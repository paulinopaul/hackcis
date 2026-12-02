import React, { type ReactElement, type ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { getCarreraById } from '@/data/carreras';
import { resolveCareerWorld } from '../lib/career-worlds';
import { CareerJourney, SceneSlot } from './CareerJourney';
import { CareerScrollGraphic } from './CareerVisualCanvas';
import { AsciiArtPiece } from './AsciiArtPiece';
import { NarratorPanel, WorkyNarrator } from './WorkyNarrator';

type TreeNode = { type?: unknown; props?: Record<string, unknown> };

function walk(node: unknown, visit: (element: TreeNode) => boolean): TreeNode | undefined {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = walk(child, visit);
      if (found) return found;
    }
    return undefined;
  }
  if (!node || typeof node !== 'object') return undefined;
  const element = node as TreeNode;
  if (!('props' in element)) return undefined;
  if (visit(element)) return element;
  return walk(element.props?.children, visit);
}

function findByType(node: unknown, type: unknown): TreeNode | undefined {
  return walk(node, (element) => element.type === type);
}

function textOf(node: unknown): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  if (node && typeof node === 'object' && 'props' in (node as TreeNode)) {
    return textOf((node as TreeNode).props?.children);
  }
  return '';
}

const hooks = vi.hoisted(() => ({ states: [] as unknown[], effects: [] as Array<() => unknown>, refs: [] as unknown[], state: 0, ref: 0 }));
vi.mock('react', async (original) => ({ ...await original<typeof import('react')>(),
  useEffect: (effect: () => unknown) => hooks.effects.push(effect),
  useId: () => 'probe-id',
  useRef: () => ({ current: hooks.refs[hooks.ref++] }),
  useState: (initial: unknown) => {
    const i = hooks.state++;
    if (!(i in hooks.states)) hooks.states[i] = typeof initial === 'function' ? initial() : initial;
    return [hooks.states[i], (value: unknown) => { hooks.states[i] = typeof value === 'function' ? value(hooks.states[i]) : value; }];
  },
}));
afterEach(() => { vi.unstubAllGlobals(); hooks.states.length = hooks.effects.length = hooks.refs.length = hooks.state = hooks.ref = 0; });

it('docks on the family margin when End fully exposes that band, even if its start is below the reading line', () => {
  const height = 1080;
  let scroll = 0;
  const zones = [0, 850, 1290, 1650, 3054, 3481, 4259].slice(0, 6).map((top, i) => {
    const bottom = [850, 1290, 1650, 3054, 3481, 4259][i];
    const dataset = { mascotDock: i % 2 ? 'right' : 'left', clip: i === 3 ? 'dia' : 'resumen' };
    return { dataset, getBoundingClientRect: () => ({ top: top - scroll, bottom: bottom - scroll }),
      getAttribute: (name: string) => name === 'data-clip' ? dataset.clip : null };
  });
  const observers: Observer[] = [];
  class Observer {
    targets: typeof zones = [];
    constructor(readonly callback: IntersectionObserverCallback, readonly options?: IntersectionObserverInit) { observers.push(this); }
    observe = (zone: typeof zones[number]) => { this.targets.push(zone); };
    update() {
      const line = this.options?.rootMargin?.startsWith('-180px') ? 180 : 0;
      const end = line ? line + 1 : height;
      this.callback(this.targets.map(target => {
        const { top, bottom } = target.getBoundingClientRect();
        return { target, isIntersecting: bottom >= line && top <= end,
          intersectionRatio: Math.max(0, Math.min(bottom, end) - Math.max(top, line)) / (bottom - top) };
      }) as unknown as IntersectionObserverEntry[], this as unknown as IntersectionObserver);
    }
  }
  vi.stubGlobal('IntersectionObserver', Observer);
  const handlers = new Map<string, Set<() => void>>();
  const doc = { scrollHeight: 4318, clientHeight: height, get scrollTop() { return scroll; } };
  vi.stubGlobal('document', { documentElement: doc, scrollingElement: doc });
  vi.stubGlobal('window', { innerHeight: height, get scrollY() { return scroll; }, scrollTo() {},
    addEventListener(name: string, handler: () => void) {
      if (!handlers.has(name)) handlers.set(name, new Set());
      handlers.get(name)!.add(handler);
    },
    removeEventListener(name: string, handler: () => void) { handlers.get(name)?.delete(handler); },
    matchMedia: () => ({ matches: true, addEventListener() {} }) });
  hooks.refs = [{ querySelectorAll: (selector: string) => selector === '[data-reveal]' ? [] : zones, querySelector: () => null }];
  const render = () => {
    hooks.state = hooks.ref = 0; hooks.effects.length = 0;
    const tree = CareerJourney({ career: getCarreraById('C28'), motionOff: true, saved: false, onBack() {}, onResults() {}, onSave() {} });
    return tree.props.children.find((child: ReactElement<Record<string, unknown>>) => child.type === WorkyNarrator).props;
  };
  expect(render().dock).toBe('left');
  hooks.effects.slice().forEach(effect => effect());
  const update = (top: number) => { scroll = top; handlers.get('scroll')?.forEach(handler => handler()); observers.forEach(observer => observer.update()); return render(); };
  expect(update(2000)).toMatchObject({ dock: 'right', clip: { id: 'C28-dia' } });
  expect(update(3100)).toMatchObject({ dock: 'left', clip: { id: 'C28-resumen' } });
  expect(update(3238)).toMatchObject({ dock: 'right' });
  expect(update(3100)).toMatchObject({ dock: 'left', clip: { id: 'C28-resumen' } });
});

it('responds to live platform preference changes without losing the manual motion pause', () => {
  const media = new Map<string, { matches: boolean; listener?: () => void; addEventListener: (name: string, sync: () => void) => void }>();
  vi.stubGlobal('window', { scrollTo() {}, matchMedia(query: string) {
    const queryState = { matches: false, addEventListener(_name: string, sync: () => void) { media.get(query)!.listener = sync; } };
    media.set(query, queryState);
    return queryState;
  } });
  function graphics(node: ReactNode): boolean | undefined {
    if (Array.isArray(node)) return node.map(graphics).find(flag => flag !== undefined);
    if (!node || typeof node !== 'object' || !('props' in node)) return;
    const el = node as ReactElement<{ enabled?: boolean; children?: ReactNode }>;
    return el.type === CareerScrollGraphic ? el.props.enabled : graphics(el.props.children);
  }
  function render(motionOff = false) {
    hooks.state = hooks.ref = 0; hooks.effects.length = 0;
    return graphics(CareerJourney({ career: getCarreraById('C12'), motionOff, saved: false, onBack() {}, onResults() {}, onSave() {} }));
  }
  const set = (query: string, matches: boolean) => { const state = media.get(query)!; state.matches = matches; state.listener?.(); };
  expect(render()).toBe(false);
  hooks.effects.slice().forEach(effect => effect());
  expect(render()).toBe(true);
  set('(hover: none)', true);
  expect(render()).toBe(false);
  set('(prefers-reduced-motion: reduce)', true);
  set('(hover: none)', false);
  expect(render()).toBe(false);
  set('(prefers-reduced-motion: reduce)', false);
  expect(render(true)).toBe(false);
  expect(render()).toBe(true);
});

it.each([
  ['C01', 'touch', ['100', '0']],
  ['C04', 'touch', ['50', '50']],
  ['C04', 'mouse', ['100', '0']],
] as const)('keeps pointer behavior scoped on a hybrid device (%s, %s)', (id, pointerType, expected) => {
  const properties = new Map<string, string>();
  const handlers = new Map<string, (event: Partial<PointerEvent>) => void>();
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
  vi.stubGlobal('requestAnimationFrame', (update: FrameRequestCallback) => {
    frames.set(++frameId, update);
    return frameId;
  });
  vi.stubGlobal('cancelAnimationFrame', (frame: number) => frames.delete(frame));
  hooks.refs = [null, {
    style: { setProperty: (key: string, value: string) => properties.set(key, value) },
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 100, height: 50 }),
    addEventListener: (key: string, fn: (event: Partial<PointerEvent>) => void) => handlers.set(key, fn),
    removeEventListener: (key: string) => handlers.delete(key),
  }];
  const render = () => {
    hooks.state = hooks.ref = 0;
    hooks.effects.length = 0;
    CareerJourney({ career: getCarreraById(id), motionOff: false, saved: false,
      onBack() {}, onResults() {}, onSave() {} });
  };
  const runPointerEffect = () => hooks.effects.at(-1)?.() as (() => void) | undefined;

  render();
  hooks.effects[0]();
  hooks.effects[1]();
  runPointerEffect();
  render();
  const cleanup = runPointerEffect();
  handlers.get('pointermove')?.({ pointerType, clientX: 120, clientY: 2 });
  for (const update of frames.values()) update(0);
  frames.clear();
  expect([properties.get('--pointer-x'), properties.get('--pointer-y')]).toEqual(expected);
  handlers.get('pointermove')?.({ pointerType, clientX: 25, clientY: 50 });
  cleanup?.();
  expect(handlers.has('pointermove')).toBe(false);
  expect(frames.size).toBe(0);
});

it('requires a click to open Worky and does not play either clip automatically', () => {
  const pause = vi.fn();
  const play = vi.fn();
  hooks.refs = [{ pause, play }];
  const render = (id: string) => {
    hooks.state = hooks.ref = 0; hooks.effects.length = 0;
    return WorkyNarrator({ clip: { id, src: `/audio-${id}.mp3`, title: id, text: 'Orientación' }, motionOff: true });
  };
  let tree = render('resumen');
  expect(tree.props['data-open']).toBe('false');
  tree.props.children[0].props.onClick();
  tree = render('dia');
  hooks.effects.slice().forEach(effect => effect());
  expect(tree.props['data-open']).toBe('true');
  expect(tree.props.children[2].props.src).toBe('/audio-dia.mp3');
  expect(play).not.toHaveBeenCalled();
  tree.props.children[0].props.onClick();
  expect(render('dia').props['data-open']).toBe('false');
});
it('keeps voluntary browser narration when a contextual recording is missing', () => {
  const speak = vi.fn();
  const cancel = vi.fn();
  vi.stubGlobal('window', { speechSynthesis: { speak, cancel } });
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    constructor(readonly text: string) {}
  });
  hooks.refs = [{ pause: vi.fn() }, null];
  const render = (id: string) => {
    hooks.state = hooks.ref = 0;
    hooks.effects.length = 0;
    return WorkyNarrator({ clip: { id, src: `/audio-${id}.mp3`, title: `Título ${id}`, text: `Guion ${id}` }, motionOff: true });
  };
  let tree = render('resumen');
  hooks.effects.slice().forEach(effect => effect());
  expect(speak).not.toHaveBeenCalled();
  tree.props.children[0].props.onClick();
  tree.props.children[2].props.onError();
  tree = render('resumen');
  const panel = tree.props.children[1];
  expect(panel.props.onToggleBrowserVoice).toBeTypeOf('function');
  panel.props.onToggleBrowserVoice();
  expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: 'Título resumen. Guion resumen', lang: 'es-PE' }));
  panel.props.onClose();
  expect(cancel).toHaveBeenCalledOnce();
  render('dia');
  hooks.effects.slice().forEach(effect => effect());
  expect(speak).toHaveBeenCalledOnce();
});

it('starts narrating once on the first scroll and offers Pausar and Silenciar', async () => {
  const play = vi.fn(() => Promise.resolve());
  const pause = vi.fn();
  hooks.refs = [{ play, pause }];
  const career = getCarreraById('C28');
  const clip = { id: 'resumen', src: '/audio-resumen.mp3', title: 'Qué es', text: 'Guion' };
  const render = (scrollStarted: boolean) => {
    hooks.state = hooks.ref = 0;
    hooks.effects.length = 0;
    return WorkyNarrator({ clip, motionOff: true, career, scrollStarted });
  };

  render(false);
  hooks.effects.slice().forEach((effect) => effect());
  expect(play).not.toHaveBeenCalled();

  render(true);
  hooks.effects.slice().forEach((effect) => effect());
  await Promise.resolve();
  expect(play).toHaveBeenCalledTimes(1);

  const pill = render(true).props.children[3];
  expect(textOf(pill)).toContain('Pausar');
  expect(textOf(pill)).toContain('Silenciar');
});

it('invites the learner to listen when autoplay is blocked, without showing an error', async () => {
  const play = vi.fn(() => Promise.reject(new Error('blocked')));
  hooks.refs = [{ play, pause: vi.fn() }];
  const career = getCarreraById('C28');
  const clip = { id: 'resumen', src: '/audio-resumen.mp3', title: 'Qué es', text: 'Guion' };
  const render = () => {
    hooks.state = hooks.ref = 0;
    hooks.effects.length = 0;
    return WorkyNarrator({ clip, motionOff: true, career, scrollStarted: true });
  };

  render();
  hooks.effects.slice().forEach((effect) => effect());
  await Promise.resolve();
  await Promise.resolve();

  const tree = render();
  expect(tree.props['data-open']).toBe('true');
  const wrapper = tree.props.children[1];
  expect(wrapper.props['data-tab']).toBe('voice');
  const panel = findByType(wrapper, NarratorPanel);
  expect(panel?.props?.autoplayBlocked).toBe(true);
  const rendered = NarratorPanel(panel!.props as Parameters<typeof NarratorPanel>[0]);
  expect(textOf(rendered)).toContain('▶ Escuchar a Worky');
  expect(textOf(rendered)).not.toContain('El audio no está disponible');
});

it('opens on the chat tab when Worky is clicked and a career is available', () => {
  hooks.refs = [];
  const career = getCarreraById('C28');
  const clip = { id: 'resumen', src: '/audio-resumen.mp3', title: 'Qué es', text: 'Guion' };
  const render = () => {
    hooks.state = hooks.ref = 0;
    hooks.effects.length = 0;
    return WorkyNarrator({ clip, motionOff: true, career });
  };

  const tree = render();
  tree.props.children[0].props.onClick();

  const opened = render();
  expect(opened.props['data-open']).toBe('true');
  expect(opened.props.children[1].props['data-tab']).toBe('chat');
});

it('opens the chat tab once on endReached and never reopens after a manual close', () => {
  const guards = {
    careerId: 'C28',
    autoTried: false,
    blocked: false,
    closed: false,
    endOpened: false,
    lastOpen: 0,
    lastBusy: false,
  };
  hooks.refs = [null, null, guards];
  const career = getCarreraById('C28');
  const clip = { id: 'resumen', src: '/audio-resumen.mp3', title: 'Qué es', text: 'Guion' };
  const render = () => {
    hooks.state = hooks.ref = 0;
    hooks.effects.length = 0;
    return WorkyNarrator({ clip, motionOff: true, career, endReached: true });
  };

  render();
  hooks.effects.slice().forEach((effect) => effect());

  const opened = render();
  expect(opened.props['data-open']).toBe('true');
  expect(opened.props.children[1].props['data-tab']).toBe('chat');
  expect(textOf(opened.props.children[1])).toContain('Terminaste de leer sobre');

  // The mascot click closes the popover by hand.
  opened.props.children[0].props.onClick();
  expect(guards.closed).toBe(true);

  guards.endOpened = false;
  render();
  hooks.effects.slice().forEach((effect) => effect());
  const closed = render();
  expect(closed.props['data-open']).toBe('false');
});

it('does not cut a playing clip when the reading band changes', () => {
  const height = 800;
  let scroll = 0;
  const zones = [
    { top: 0, bottom: 400, mascotDock: 'left', clip: 'resumen' },
    { top: 400, bottom: 900, mascotDock: 'right', clip: 'dia' },
    { top: 900, bottom: 1400, mascotDock: 'left', clip: 'resumen' },
  ].map(({ top, bottom, mascotDock, clip }) => {
    const dataset = { mascotDock, clip };
    return {
      dataset,
      getBoundingClientRect: () => ({ top: top - scroll, bottom: bottom - scroll }),
      getAttribute: (name: string) => (name === 'data-clip' ? dataset.clip : null),
    };
  });
  const observers: Observer[] = [];
  class Observer {
    targets: typeof zones = [];
    constructor(readonly callback: IntersectionObserverCallback, readonly options?: IntersectionObserverInit) {
      observers.push(this);
    }
    observe = (zone: typeof zones[number]) => { this.targets.push(zone); };
    update() {
      const line = this.options?.rootMargin?.startsWith('-180px') ? 180 : 0;
      this.callback(this.targets.map((target) => {
        const { top, bottom } = target.getBoundingClientRect();
        return { target, isIntersecting: bottom >= line && top <= line + 1, intersectionRatio: 1 };
      }) as unknown as IntersectionObserverEntry[], this as unknown as IntersectionObserver);
    }
  }
  vi.stubGlobal('IntersectionObserver', Observer);
  const handlers = new Map<string, Set<() => void>>();
  const doc = { scrollHeight: 1500, clientHeight: height, get scrollTop() { return scroll; } };
  vi.stubGlobal('document', { documentElement: doc, scrollingElement: doc });
  vi.stubGlobal('window', {
    innerHeight: height,
    get scrollY() { return scroll; },
    scrollTo() {},
    addEventListener(name: string, handler: () => void) {
      if (!handlers.has(name)) handlers.set(name, new Set());
      handlers.get(name)!.add(handler);
    },
    removeEventListener(name: string, handler: () => void) { handlers.get(name)?.delete(handler); },
    matchMedia: () => ({ matches: true, addEventListener() {} }),
  });
  hooks.refs = [{
    querySelectorAll: (selector: string) => (selector === '[data-reveal]' ? [] : zones),
    querySelector: () => null,
  }];
  const render = () => {
    hooks.state = hooks.ref = 0;
    hooks.effects.length = 0;
    const tree = CareerJourney({ career: getCarreraById('C28'), motionOff: true, saved: false, onBack() {}, onResults() {}, onSave() {} });
    return tree.props.children.find((child: ReactElement<Record<string, unknown>>) => child.type === WorkyNarrator)!.props as {
      clip: { id: string };
      onVoiceBusyChange?: (busy: boolean) => void;
    };
  };
  const arm = () => {
    const props = render();
    hooks.effects.slice().forEach((effect) => effect());
    return props;
  };
  const fire = (top: number) => {
    scroll = top;
    handlers.get('scroll')?.forEach((handler) => handler());
    observers.forEach((observer) => observer.update());
  };

  const first = arm();
  first.onVoiceBusyChange?.(true);
  fire(500);
  expect(render().clip.id).toBe('C28-resumen');

  const second = arm();
  second.onVoiceBusyChange?.(false);
  fire(500);
  expect(render().clip.id).toBe('C28-dia');
});

it('uses the career-specific ASCII after both hero WebP requests fail', () => {
  const piece = resolveCareerWorld(getCarreraById('C21')).ascii.hero;
  const render = () => {
    hooks.state = hooks.ref = 0; hooks.effects.length = 0;
    return SceneSlot({ src: ['/law/hero.webp', '/law/card.webp'], alt: '',
      children: AsciiArtPiece({ piece, motionOff: true, variant: 'scene' }) })!;
  };
  type Scene = { props: Record<string, string> };
  type Photo = { props: { src: string; 'data-loaded': string; onLoad: () => void; onError: () => void } };
  type Slot = { props: { children: [Scene, Photo | false] } };
  const scene = (slot: Slot) => slot.props.children[0];
  const photo = (slot: Slot) => slot.props.children[1] as Photo;
  let tree = render() as unknown as Slot;
  // The scene is the base layer and the hidden photo covers it only once it loads.
  expect(scene(tree).props).toMatchObject({ 'data-ascii-piece': piece, 'data-ascii-variant': 'scene' });
  expect(photo(tree).props).toMatchObject({ src: '/law/hero.webp', 'data-loaded': 'false' });
  photo(tree).props.onLoad();
  expect(photo(render()).props['data-loaded']).toBe('true');
  photo(tree).props.onError();
  tree = render();
  expect(photo(tree).props).toMatchObject({ src: '/law/card.webp', 'data-loaded': 'false' });
  photo(tree).props.onError();
  tree = render();
  expect(tree.props.children.filter(Boolean)).toHaveLength(1);
  expect(scene(tree).props['data-ascii-piece']).toBe(piece);
});
