import type { ReadInputBarcodeFormat, ReadResult } from "zxing-wasm/reader";
import { type Gs1Fact, readGs1 } from "./gs1";
import type { CodeKind } from "./kinds";

export interface Point {
  x: number;
  y: number;
}

/** A code found in a picture. */
export interface FoundCode {
  value: string;
  /** Left out for kinds that Vera reads but does not draw, such as Aztec. */
  kind?: CodeKind;
  /** Clockwise from the top left of the code, in pixels of the picture. */
  corners: readonly [Point, Point, Point, Point];
}

/** What a scan hands to the app, whichever way it came in. */
export interface ScannedCode {
  /** What is in the code. */
  value: string;
  /** Which kind of code it was. */
  kind?: CodeKind;
  /** How it came in. */
  from: "camera" | "photo" | "handheld" | "typed";
  /** What a GS1 code says: the product, the batch, when it expires. */
  facts: Gs1Fact[] | null;
}

export const scanned = (
  value: string,
  from: ScannedCode["from"],
  kind?: CodeKind,
): ScannedCode => ({ value, kind, from, facts: readGs1(value) });

const FORMATS: Record<CodeKind, ReadInputBarcodeFormat> = {
  qr: "QRCode",
  datamatrix: "DataMatrix",
  "gs1-datamatrix": "DataMatrix",
  code128: "Code128",
  "gs1-128": "Code128",
  // An American UPC-A is an EAN-13 that starts with a zero, so one name covers both.
  ean13: "EAN13",
  ean8: "EAN8",
  itf14: "ITF",
  code39: "Code39",
  pdf417: "PDF417",
};

const ALL = Object.keys(FORMATS) as CodeKind[];

let file: string | undefined;

/**
 * Tells the scanner where its reader file is, when your build tool does not serve it by itself.
 * Copy `@vera-ui/barcodes/zxing_reader.wasm` next to your own files and give its address, once,
 * before the first scanner opens. It never comes from somebody else's server.
 */
export function configureScanner({ readerFile }: { readerFile: string }): void {
  file = readerFile;
}

const kindOf = ({ format, contentType }: ReadResult): CodeKind | undefined => {
  const gs1 = contentType === "GS1";
  if (/^QRCode/.test(format)) return "qr";
  if (format === "DataMatrix") return gs1 ? "gs1-datamatrix" : "datamatrix";
  if (format === "Code128") return gs1 ? "gs1-128" : "code128";
  if (/^(EAN13|UPCA|ISBN)$/.test(format)) return "ean13";
  if (format === "EAN8") return "ean8";
  if (format === "ITF" || format === "ITF14") return "itf14";
  if (/^Code39/.test(format)) return "code39";
  if (/PDF417$/.test(format)) return "pdf417";
  return undefined;
};

export type Reader = (picture: ImageData, kinds?: readonly CodeKind[]) => Promise<FoundCode[]>;

let loading: Promise<Reader> | undefined;

/** Loads the reader once. It is about 400 kB, so it waits until a scanner opens. */
export function loadReader(): Promise<Reader> {
  loading ??= (async (): Promise<Reader> => {
    const { prepareZXingModule, readBarcodes } = await import("zxing-wasm/reader");
    const address = file ?? new URL("../zxing_reader.wasm", import.meta.url).href;
    await prepareZXingModule({
      overrides: { locateFile: () => address },
      fireImmediately: true,
    });
    return async (picture, kinds = ALL) => {
      const wanted = kinds.length > 0 ? kinds : ALL;
      const found = await readBarcodes(picture, {
        formats: [...new Set(wanted.map((kind) => FORMATS[kind]))],
        maxNumberOfSymbols: 6,
      });
      return found.flatMap((each) => {
        const kind = kindOf(each);
        if (!each.isValid || !each.text || (kind && !wanted.includes(kind))) return [];
        const { topLeft, topRight, bottomRight, bottomLeft } = each.position;
        return [{ value: each.text, kind, corners: [topLeft, topRight, bottomRight, bottomLeft] }];
      });
    };
  })();
  // A failed download may work the next time.
  loading.catch(() => {
    loading = undefined;
  });
  return loading;
}

/** Reads the codes in a picture file, for uploads and tests. Gives an empty list for none. */
export async function readPicture(
  picture: Blob,
  kinds?: readonly CodeKind[],
): Promise<FoundCode[]> {
  const read = await loadReader();
  const bitmap = await createImageBitmap(picture);
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const paint = canvas.getContext("2d", { willReadFrequently: true });
  if (!paint) return [];
  // A drawing without a ground would be black on nothing.
  paint.fillStyle = "#fff";
  paint.fillRect(0, 0, canvas.width, canvas.height);
  paint.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const found = await read(paint.getImageData(0, 0, canvas.width, canvas.height), kinds);
  const back = ({ x, y }: Point): Point => ({ x: x / scale, y: y / scale });
  return found.map((each) => {
    const [a, b, c, d] = each.corners;
    return { ...each, corners: [back(a), back(b), back(c), back(d)] };
  });
}
