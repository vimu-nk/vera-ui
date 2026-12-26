import type { FormatSettings } from "@vera-ui/react";
import { wordsFor } from "@vera-ui/react/kit";
import {
  code39,
  code128,
  datamatrix,
  ean8,
  ean13,
  gs1_128,
  gs1datamatrix,
  itf14,
  pdf417,
} from "bwip-js/browser";
import { codeWords } from "../words";
import type { BarcodeKind } from "./kinds";

export interface Letter {
  x: number;
  y: number;
  text: string;
}

export interface Drawn {
  /** Measured in modules: the thinnest bar or the smallest square is 1 wide. */
  width: number;
  height: number;
  path: string;
  /** A frame around the bars, drawn on its own because it overlaps them. */
  frame?: string;
  /** Digits that sit between the bars, as EAN codes have them. */
  letters: readonly Letter[];
  /** The empty edge the standard asks for on the left and right, in modules. */
  quiet: number;
}

/** Takes the bars from the encoder as one path, so they stay sharp at any size. */
function collector() {
  let width = 0;
  let height = 0;
  let path = "";
  let shapes = "";
  const letters: Letter[] = [];
  return {
    scale: (): [number, number] => [1, 1],
    measure: (text: string, _font: string, w: number, h: number) => ({
      width: text.length * w * 0.6,
      ascent: h,
      descent: 0,
    }),
    init(w: number, h: number) {
      width = w;
      height = h;
    },
    line(x0: number, y0: number, _x1: number, y1: number, thick: number) {
      const top = Math.min(y0, y1);
      path += `M${x0 - Math.ceil(thick / 2)} ${top}h${thick}v${Math.abs(y1 - y0)}h-${thick}z`;
    },
    polygon(points: [number, number][]) {
      shapes += `M${points.map(([x, y]) => `${x} ${y}`).join("L")}z`;
    },
    hexagon() {},
    ellipse() {},
    fill() {},
    text(x: number, y: number, text: string) {
      letters.push({ x, y, text });
    },
    end: () =>
      path
        ? { width, height, path, frame: shapes, letters }
        : { width, height, path: shapes, letters },
  };
}

const encoders = {
  code128,
  ean13,
  ean8,
  itf14,
  code39,
  "gs1-128": gs1_128,
  datamatrix,
  "gs1-datamatrix": gs1datamatrix,
  pdf417,
};
const QUIET: Record<BarcodeKind, number> = {
  code128: 10,
  "gs1-128": 10,
  code39: 10,
  itf14: 10,
  // The first digit already stands in the edge on the left.
  ean13: 7,
  ean8: 7,
  datamatrix: 2,
  "gs1-datamatrix": 2,
  pdf417: 2,
};
/** The encoder measures heights in millimeters at 72 dots per inch. */
const DOT = 25.4 / 72;

/**
 * Turns a value into bars, or says that it does not fit. `height` is in modules and only counts
 * for codes made of bars.
 */
export function drawBars(
  kind: BarcodeKind,
  value: string,
  height: number,
  settings?: FormatSettings,
): Drawn | string {
  try {
    const square = kind === "datamatrix" || kind === "gs1-datamatrix" || kind === "pdf417";
    const ean = kind === "ean13" || kind === "ean8";
    const drawn = encoders[kind](
      {
        bcid: kind,
        text: value,
        includetext: ean,
        ...(square ? {} : { height: height * DOT }),
      },
      collector(),
    );
    return { ...drawn, quiet: QUIET[kind] };
  } catch {
    const words = wordsFor("codes", codeWords, settings);
    return kind === "datamatrix" || kind === "gs1-datamatrix" || kind === "pdf417"
      ? words.tooLong
      : words.doesNotFit;
  }
}
