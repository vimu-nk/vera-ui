import { drawCode } from "./code-drawing";
import type { CodeKind } from "./kinds";
import { INK, PAPER } from "./picture";

const quote = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/**
 * A code as the text of an SVG file, with its white edge, for a PDF or an email. Throws the same
 * words that `checkCode` gives when the value does not fit.
 */
export function codeSvg(kind: CodeKind, value: string, height?: number): string {
  const drawn = drawCode(kind, value, height);
  if (typeof drawn === "string") throw new Error(drawn);
  const { quiet, path, frame = "", letters } = drawn;
  const over = Math.min(quiet, 4);
  const [width, tall] = [drawn.width + quiet * 2, drawn.height + over * 2];
  const words = letters
    .map(({ x, y, text }) => `<text x="${x}" y="${y}">${quote(text)}</text>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 4}" height="${tall * 4}" viewBox="${-quiet} ${-over} ${width} ${tall}" shape-rendering="crispEdges" fill="${INK}" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="500"><path fill="${PAPER}" d="M${-quiet} ${-over}h${width}v${tall}h${-width}z"/><path d="${path}"/>${frame && `<path d="${frame}"/>`}${words}</svg>`;
}
