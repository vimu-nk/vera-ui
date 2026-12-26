import type { FormatSettings } from "@vera-ui/react";
import { wordsFor } from "@vera-ui/react/kit";
import { signatureWords } from "../words";
import { inkBounds, inkLength, inkPath, type Stroke } from "./ink";

/** Drawn by finger, pen or mouse. Plain data, so it can be saved as JSON. */
export interface DrawnSignature {
  kind: "drawn";
  strokes: readonly Stroke[];
  /** Size of the pad that it was drawn on. */
  width: number;
  height: number;
}

export interface TypedSignature {
  kind: "typed";
  name: string;
}

export type SignatureValue = DrawnSignature | TypedSignature;

/** Dark ink for files and paper, whatever the theme on screen. */
const INK = "#10151f";

/**
 * Says why something is not a signature yet, or gives `null`. The words are English, unless you
 * give the settings from `useFormat`.
 */
export function checkSignature(
  value: SignatureValue | null | undefined,
  settings?: FormatSettings,
): string | null {
  const words = wordsFor("signature", signatureWords, settings);
  if (!value) return words.signFirst;
  if (value.kind === "typed") return value.name.trim().length < 2 ? words.typeFullName : null;
  if (value.strokes.length === 0) return words.signFirst;
  return inkLength(value.strokes) < 60 ? words.tooShort : null;
}

const quote = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const fontNow = (): string =>
  (typeof document !== "undefined" &&
    getComputedStyle(document.documentElement).getPropertyValue("--vera-signature-font").trim()) ||
  "serif";

/** How wide typed words are at 100 px, so the drawing fits them. */
export function measureName(name: string): number {
  const paint = document.createElement("canvas").getContext("2d");
  if (!paint) return name.length * 52;
  paint.font = `italic 400 100px ${fontNow()}`;
  return paint.measureText(name).width;
}

/** The signature as the text of an SVG file, with nothing behind it and no empty edge. */
export function signatureSvg(value: SignatureValue, color = INK): string {
  if (value.kind === "typed") {
    const width = Math.ceil(measureName(value.name) + 24);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="140" viewBox="0 0 ${width} 140"><text x="12" y="100" font-size="100" font-style="italic" font-family="${quote(fontNow()).replace(/"/g, "'")}" fill="${color}">${quote(value.name)}</text></svg>`;
  }
  const { x, y, width, height } = inkBounds(value.strokes);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(width)}" height="${Math.ceil(height)}" viewBox="${[x, y, width, height].map((each) => each.toFixed(1)).join(" ")}"><path fill="${color}" d="${inkPath(value.strokes)}"/></svg>`;
}

/** The signature as a PNG with nothing behind it, for a PDF or an older system. */
export async function signaturePng(value: SignatureValue, wide = 800): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const paint = canvas.getContext("2d");
  if (!paint) throw new Error("This browser cannot make the picture.");
  if (value.kind === "typed") {
    // A picture made from text cannot load fonts, so the words are painted straight.
    const font = `italic 400 100px ${fontNow()}`;
    await document.fonts.load(font, value.name).catch(() => {});
    const width = measureName(value.name) + 24;
    const scale = wide / width;
    canvas.width = wide;
    canvas.height = Math.ceil(140 * scale);
    paint.scale(scale, scale);
    paint.font = font;
    paint.fillStyle = INK;
    paint.fillText(value.name, 12, 100);
  } else {
    const { x, y, width, height } = inkBounds(value.strokes);
    const scale = wide / width;
    canvas.width = wide;
    canvas.height = Math.ceil(height * scale);
    paint.scale(scale, scale);
    paint.translate(-x, -y);
    paint.fillStyle = INK;
    paint.fill(new Path2D(inkPath(value.strokes)));
  }
  return new Promise((done, fail) =>
    canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error("No picture"))), "image/png"),
  );
}
