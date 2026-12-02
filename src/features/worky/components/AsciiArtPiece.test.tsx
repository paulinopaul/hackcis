import { afterEach, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AsciiArtPiece } from './AsciiArtPiece';
import { HeroCursorEffect } from './HeroCursorEffect';

const probe = vi.hoisted(() => ({
  effect: undefined as (() => () => void) | undefined,
  pre: { hidden: true },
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

function render(piece: Parameters<typeof AsciiArtPiece>[0]['piece'] = 'matrix-rain', motionOff = false) {
  return renderToStaticMarkup(AsciiArtPiece({ piece, motionOff }));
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
  probe.play.mockReset();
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
