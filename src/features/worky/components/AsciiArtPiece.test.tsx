import { afterEach, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CAREER_ASCII_LOADERS } from '../lib/career-ascii-loaders';
import { AsciiArtPiece } from './AsciiArtPiece';
import { HeroCursorEffect } from './HeroCursorEffect';

const probe = vi.hoisted(() => ({
  effect: undefined as (() => () => void) | undefined,
  pre: { hidden: true, innerHTML: '', parentElement: {}, style: { setProperty: vi.fn() } },
  play: vi.fn(),
}));
vi.mock('react', async (original) => ({
  ...await original<typeof import('react')>(),
  useEffect: (effect: typeof probe.effect) => { probe.effect = effect; },
  useRef: () => ({ current: probe.pre }),
}));
vi.mock('ascii-magic-art/runtime/player.js', () => ({ play: probe.play }));
vi.mock('ascii-magic-art/pieces/matrix-rain.js', () => ({
  meta: { slug: 'matrix-rain' },
  default: () => () => '01',
}));

function render(
  piece: Parameters<typeof AsciiArtPiece>[0]['piece'] = 'matrix-rain',
  motionOff = false,
  variant?: 'overlay' | 'scene',
) {
  return renderToStaticMarkup(AsciiArtPiece({ piece, motionOff, variant }));
}

const reduced = '(prefers-reduced-motion: reduce)';
const noHover = '(hover: none)';

function stubMedia(active: string[] = []) {
  const queries = new Map<string, { matches: boolean; listeners: Set<() => void> }>();
  vi.stubGlobal('window', {
    matchMedia(query: string) {
      const listeners = new Set<() => void>();
      const media = { matches: active.includes(query), listeners };
      queries.set(query, media);
      return Object.assign(media, {
        addEventListener: (_name: string, sync: () => void) => listeners.add(sync),
        removeEventListener: (_name: string, sync: () => void) => listeners.delete(sync),
      });
    },
  });
  return queries;
}

afterEach(() => {
  probe.effect = undefined;
  probe.pre.hidden = true;
  probe.pre.innerHTML = '';
  probe.pre.style.setProperty.mockReset();
  probe.play.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each([
  ['ascii-scan', 'matrix-rain'],
  ['folio-light', null],
  ['clinical-lens', 'heartbeat-rule'],
  ['cad-crosshair', null],
  ['network-ripple', 'network-topology'],
] as const)('renders the %s decoration and its matching art when requested', (effect, piece) => {
  const paused = renderToStaticMarkup(HeroCursorEffect({ effect, motionOff: true }));
  expect(paused).toMatch(new RegExp(`^<div[^>]*data-cursor-effect="${effect}"[^>]*data-motion="off"[^>]*aria-hidden="true"`));
  const active = renderToStaticMarkup(HeroCursorEffect({ effect, motionOff: false }));
  expect(active).toContain('data-motion="on"');
  for (const markup of [paused, active]) {
    if (piece) expect(markup).toContain(`data-ascii-piece="${piece}"`);
    else expect(markup).not.toContain('data-ascii-piece');
  }
  expect(probe.play).not.toHaveBeenCalled();
});

it.each(['matrix-rain', 'network-topology', 'heartbeat-rule'] as const)(
  'renders a nonempty decorative SSR frame for %s without starting a player',
  (piece) => {
    const markup = render(piece, true);
    expect(markup).toContain(`data-ascii-piece="${piece}"`);
    expect(markup).toMatch(/<pre[^>]*aria-hidden="true"[^>]*>\s*\S[^<]*<\/pre>/);
    expect(probe.play).not.toHaveBeenCalled();
  },
);

it.each([
  { motionOff: false, active: [], still: false },
  { motionOff: true, active: [], still: true },
  { motionOff: false, active: [reduced], still: true },
  { motionOff: false, active: [noHover], still: true },
])('mounts with still=$still and stops once (pause=$motionOff, media=$active)', async ({ motionOff, active, still }) => {
  const queries = stubMedia(active);
  const stop = vi.fn();
  probe.play.mockReturnValue(stop);
  render('matrix-rain', motionOff);
  expect(probe.play).not.toHaveBeenCalled();

  const cleanup = probe.effect!();
  await vi.dynamicImportSettled();
  expect(probe.play).toHaveBeenCalledExactlyOnceWith(
    probe.pre, expect.objectContaining({ meta: { slug: 'matrix-rain' } }),
    expect.objectContaining({ still, look: { mono: true } }),
  );
  expect(probe.pre.hidden).toBe(false);

  cleanup();
  expect(stop).toHaveBeenCalledTimes(1);
  expect(probe.pre.hidden).toBe(true);
  expect([...queries.values()].every(({ listeners }) => listeners.size === 0)).toBe(true);
});

it('replaces the running player with a frozen frame if reduced motion changes', async () => {
  const queries = stubMedia();
  const stopAnimated = vi.fn();
  const stopStill = vi.fn();
  probe.play.mockReturnValueOnce(stopAnimated).mockReturnValueOnce(stopStill);
  render();
  const cleanup = probe.effect!();
  await vi.dynamicImportSettled();

  const media = queries.get(reduced)!;
  media.matches = true;
  media.listeners.forEach((sync) => sync());
  expect(stopAnimated).toHaveBeenCalledTimes(1);
  expect(probe.play).toHaveBeenLastCalledWith(probe.pre, expect.anything(), expect.objectContaining({ still: true }));
  cleanup();
  expect(stopAnimated).toHaveBeenCalledTimes(1);
  expect(stopStill).toHaveBeenCalledTimes(1);
});

it('does not start a late player if the effect has already been cleaned up', async () => {
  const queries = stubMedia();
  render();
  probe.effect!()();
  await vi.dynamicImportSettled();
  expect(probe.play).not.toHaveBeenCalled();
  expect(probe.pre.hidden).toBe(true);
  expect([...queries.values()].every(({ listeners }) => listeners.size === 0)).toBe(true);
});

it('leaves the frozen fallback visible when playback fails', async () => {
  stubMedia();
  probe.play.mockImplementation(() => { throw new Error('playback unavailable'); });
  const markup = render();
  const cleanup = probe.effect!();
  await vi.dynamicImportSettled();
  expect(probe.play).toHaveBeenCalledTimes(1);
  expect(markup).toMatch(/<pre[^>]*aria-hidden="true"[^>]*>\s*\S[^<]*<\/pre>/);
  expect(probe.pre.hidden).toBe(true);
  cleanup();
});

it('keeps the overlay default and gives a scene its own decorative SSR fallback', () => {
  expect(render()).toBe(render('matrix-rain', false, 'overlay'));
  const markup = render('heart-blood-flow', true, 'scene');
  expect(markup).toContain('data-ascii-variant="scene"');
  expect(markup).toMatch(/<pre[^>]*aria-hidden="true"[^>]*>\s*\S[^<]*<\/pre>/);
  expect(probe.play).not.toHaveBeenCalled();
});

function stubObserver() {
  let notify!: IntersectionObserverCallback;
  const disconnect = vi.fn();
  const observe = vi.fn();
  class Observer {
    constructor(callback: IntersectionObserverCallback) { notify = callback; }
    disconnect = disconnect;
    observe = observe;
  }
  window.IntersectionObserver = Observer as unknown as typeof IntersectionObserver;
  return {
    disconnect, observe,
    emit(isIntersecting: boolean) {
      notify([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
    },
  };
}

it('keeps the overlay immediate even when the browser supports intersection observers', async () => {
  stubMedia();
  const observer = stubObserver();
  const stop = vi.fn();
  probe.play.mockReturnValue(stop);
  render();
  const cleanup = probe.effect!();
  await vi.dynamicImportSettled();
  expect(observer.observe).not.toHaveBeenCalled();
  expect(probe.play).toHaveBeenCalledOnce();
  cleanup();
  expect(stop).toHaveBeenCalledOnce();
});

it('defers scene loading until near the viewport and sizes a real frozen frame to its grid', async () => {
  stubMedia([noHover]);
  const observer = stubObserver();
  const load = vi.spyOn(CAREER_ASCII_LOADERS, 'heart-blood-flow');
  const { play, frameHTML } = await vi.importActual<{
    play: typeof import('ascii-magic-art/runtime/player.js').play;
    frameHTML: (frame: ReturnType<ReturnType<typeof art.default>>) => string;
  }>('ascii-magic-art/runtime/player.js');
  const art = await import('ascii-magic-art/pieces/heart-blood-flow.js');
  probe.play.mockImplementation(play);
  render('heart-blood-flow', false, 'scene');
  const cleanup = probe.effect!();
  expect(observer.observe).toHaveBeenCalledExactlyOnceWith(probe.pre.parentElement);
  observer.emit(false);
  await vi.dynamicImportSettled();
  expect(load).not.toHaveBeenCalled();
  expect(probe.play).not.toHaveBeenCalled();
  expect(probe.pre.hidden).toBe(true);

  observer.emit(true);
  await vi.dynamicImportSettled();
  expect(observer.disconnect).toHaveBeenCalledOnce();
  expect(load).toHaveBeenCalledOnce();
  expect(probe.play).toHaveBeenCalledWith(probe.pre, expect.objectContaining({ meta: art.meta }),
    expect.objectContaining({ still: true, look: { mono: true } }));
  const frame = art.default()(0);
  expect(probe.pre.innerHTML).toBe(frameHTML(typeof frame === 'string' ? frame : frame.text));
  expect(probe.pre.style.setProperty).toHaveBeenCalledWith('--ascii-cols', String(art.meta.cols));
  expect(probe.pre.style.setProperty).toHaveBeenCalledWith('--ascii-rows', String(art.meta.rows));
  expect(probe.pre.hidden).toBe(false);

  cleanup();
  expect(probe.pre.hidden).toBe(true);
});
