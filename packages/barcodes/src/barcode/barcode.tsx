import { useFormat } from "@vera-ui/react";
import { useWords } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useMemo, useRef } from "react";
import { drawBars } from "../lib/bars";
import { CodeDrawing, CodeWords } from "../lib/code-drawing";
import { type BarcodeKind, checkCode } from "../lib/kinds";
import { Plate } from "../lib/plate";
import { codeKindWords, codeWords } from "../words";

export interface BarcodeProps {
  /** What to put in the code. GS1 kinds take numbers in brackets: "(01)09521234543213(17)261231". */
  value: string;
  /**
   * `code128` for your own numbers, `ean13` and `ean8` for products in stores, `itf14` for boxes,
   * `gs1-128` for pallets and parcels, `datamatrix` for small parts, `pdf417` for documents.
   * @default "code128"
   */
  kind?: BarcodeKind;
  /** What it belongs to, in Title Case: "Forklift 12". Also names the downloaded file. */
  label?: string;
  /** Height of the bars in pixels. Square codes use it as their size. @default 72 */
  height?: number;
  /** Width of the thinnest bar in pixels. Below 2, many screens and printers blur. @default 2 */
  bar?: number;
  /** Shows the value under the bars, so people can type it when the code is torn. @default true */
  showValue?: boolean;
  /** Under the code: what it is or what it's for. */
  caption?: ReactNode;
  /** Shows Copy and Download. */
  actions?: boolean;
  className?: string;
}

/**
 * The codes on goods, assets, boxes and pallets. A value that does not fit is explained in words,
 * down to the digit that is wrong, instead of drawing a code that no scanner reads.
 */
export function Barcode({
  value,
  kind = "code128",
  label,
  height = 72,
  bar = 2,
  showValue = true,
  caption,
  actions = false,
  className,
}: BarcodeProps): ReactElement {
  const settings = useFormat();
  const words = useWords("codes", codeWords);
  const names = useWords("codeKinds", codeKindWords);
  const svg = useRef<SVGSVGElement>(null);
  const drawn = useMemo(
    () =>
      checkCode(kind, value, settings) ??
      drawBars(kind, value, Math.max(8, Math.round(height / bar)), settings),
    [kind, value, height, bar, settings],
  );
  const problem = typeof drawn === "string" ? drawn : undefined;
  const square = kind === "datamatrix" || kind === "gs1-datamatrix";
  const width =
    typeof drawn === "string"
      ? undefined
      : square
        ? (height / drawn.height) * (drawn.width + drawn.quiet * 2)
        : (drawn.width + drawn.quiet * 2) * bar;
  // EAN codes carry their digits between the bars.
  const below = showValue && typeof drawn !== "string" && drawn.letters.length === 0;
  return (
    <Plate
      code={svg}
      name={label ?? value}
      caption={caption}
      actions={actions}
      problem={problem}
      className={className}
    >
      {typeof drawn !== "string" && (
        <div
          key={value}
          className="flex animate-enter flex-col items-center reduced-motion:animate-none"
        >
          <CodeDrawing
            ref={svg}
            drawn={drawn}
            label={words.picture(names[kind], value, label)}
            className="h-auto max-w-full"
            style={{ width }}
          />
          {below && (
            <span
              aria-hidden
              // Long values wrap under a square code, and stay as wide as the bars under others.
              className="px-2 pb-1.5 text-center type-code-01 break-words text-black"
              style={{ maxWidth: Math.max(width ?? 0, 176) }}
            >
              <CodeWords value={value} />
            </span>
          )}
        </div>
      )}
    </Plate>
  );
}
