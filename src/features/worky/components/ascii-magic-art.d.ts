declare module 'ascii-magic-art/pieces/*.js' {
  interface PieceMetadata {
    slug: string;
    cols: number;
    rows: number;
    fps: number;
    cell?: 'square';
    palette?: Record<string, string>;
  }
  export const meta: PieceMetadata;
  export default function create(): (time: number) => string | { text: string; color: string };
}

declare module 'ascii-magic-art/runtime/player.js' {
  export function play(
    pre: HTMLPreElement,
    piece: typeof import('ascii-magic-art/pieces/matrix-rain.js'),
    options?: { still?: boolean; dom?: boolean; maxFps?: number; look?: { mono?: boolean } },
  ): () => void;
}
