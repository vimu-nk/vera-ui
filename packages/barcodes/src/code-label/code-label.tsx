import { type FormatSettings, useFormat } from "@vera-ui/react";
import { cn, useWords, wordsFor } from "@vera-ui/react/kit";
import type { CSSProperties, ReactElement } from "react";
import { CodeDrawing, CodeWords, drawCode } from "../lib/code-drawing";
import { type CodeKind, checkCode, isSquare } from "../lib/kinds";
import { codeKindWords, codeWords } from "../words";

export interface LabelFact {
  /** In Title Case: "Weight". */
  label: string;
  value: string;
}

export interface LabelContent {
  /** What it is on, in a few words: "Forklift 12". */
  title: string;
  /** Above the title: the owner, the sender or the shelf. */
  note?: string;
  /** `text` is printed for people when the value is long: "VW-004821" for a web address. */
  code: { kind: CodeKind; value: string; text?: string };
  /** The rest, most important first. Small labels show the first ones only. */
  facts?: readonly LabelFact[];
  /** The address of a picture for the corner. Black on white prints best. */
  logo?: string;
}

/** Sizes in millimeters, for the rolls that label printers use most. */
export const labelSizes = {
  /** Parcels and pallets. */
  parcel: [100, 150],
  /** Boxes. */
  box: [100, 70],
  /** Shelves and assets. */
  shelf: [62, 29],
  /** Small parts. */
  small: [40, 20],
} as const;
export type LabelSize = keyof typeof labelSizes | readonly [width: number, height: number];

export interface CodeLabelProps extends LabelContent {
  /** A name, or width and height in millimeters. @default "shelf" */
  size?: LabelSize;
  className?: string;
}

export const sizeOf = (size: LabelSize): readonly [number, number] =>
  typeof size === "string" ? labelSizes[size] : size;

/** Everything on a label follows from its size. All numbers are millimeters. */
function measure(size: LabelSize, kind: CodeKind) {
  const [width, height] = sizeOf(size);
  const beside = isSquare(kind) && width / height > 1.15;
  // The size of the words. A label is read at arm's length, so small ones do not shrink forever.
  const word = Math.max(1.9, Math.min(4.8, width / (beside ? 24 : 21), height / 11));
  const edge = Math.max(1.5, word * 0.85);
  return { width, height, word, edge, beside };
}

const THINNEST = 0.19;

/**
 * Says when a code would print too fine to scan on a label of that size, with a way out, or `null`
 * when it is fine. The words are English, unless you give the settings from `useFormat`.
 */
export function checkLabel(
  { code }: Pick<LabelContent, "code">,
  size: LabelSize,
  settings?: FormatSettings,
): string | null {
  const problem = checkCode(code.kind, code.value, settings);
  if (problem) return problem;
  const drawn = drawCode(code.kind, code.value, undefined, settings);
  if (typeof drawn === "string") return drawn;
  const { width, height, edge, beside } = measure(size, code.kind);
  const inside = width - edge * 2;
  const room = beside ? Math.min(height - edge * 2, inside * 0.44) : inside;
  const bar = room / (drawn.width + (isSquare(code.kind) ? 0 : drawn.quiet * 2));
  if (bar >= THINNEST) return null;
  return wordsFor("codes", codeWords, settings).tooFine(bar.toFixed(2), isSquare(code.kind));
}

/**
 * One label at its real size: what it is, the facts people look for, and the code. Everything
 * scales with the size, and a small label keeps what matters most. Print many with Label Sheet.
 */
export function CodeLabel({
  title,
  note,
  code,
  facts = [],
  logo,
  size = "shelf",
  className,
}: CodeLabelProps): ReactElement {
  const settings = useFormat();
  const words = useWords("codes", codeWords);
  const names = useWords("codeKinds", codeKindWords);
  const { width, height, word, edge, beside } = measure(size, code.kind);
  const inside = width - edge * 2;
  const square = isSquare(code.kind);
  const tall = height > width * 1.1;
  const lines = (height - edge * 2) / word;

  // The bars take about a third of the height, and are as wide as the label.
  const barsTall = tall ? height * 0.38 : Math.min(height * 0.36, 30);
  const first = drawCode(code.kind, code.value, undefined, settings);
  const bar =
    typeof first === "string" ? 0 : Math.min(0.5, inside / (first.width + first.quiet * 2));
  const drawn =
    square || typeof first === "string"
      ? first
      : drawCode(code.kind, code.value, Math.max(8, Math.round(barsTall / bar)), settings);
  // Beside words, the code leaves them more than half of the label.
  const side = beside
    ? Math.min(height - edge * 2, inside * 0.44)
    : Math.min(inside, height * 0.42);

  const noteLines = note ? 1.3 : 0;
  const rows = beside
    ? Math.floor((lines - noteLines - 3.4) / 1.35)
    : tall
      ? 6
      : Math.floor((lines - noteLines - 2.1 - barsTall / word - 1.5) / 2.3) * 3;
  const shown = facts.slice(0, Math.max(0, rows));

  const value = (
    <span
      className="block font-mono leading-[1.15] break-words"
      style={{ fontSize: "0.82em", letterSpacing: beside ? undefined : "0.04em" }}
    >
      <CodeWords value={code.text ?? code.value} />
    </span>
  );
  const head = (
    <div className="flex min-w-0 items-start justify-between gap-[1em]">
      <div className="min-w-0 flex-1">
        {note && (
          <p className="m-0 truncate leading-[1.3]" style={{ fontSize: "0.85em" }}>
            {note}
          </p>
        )}
        <p
          className={cn(
            "m-0 leading-[1.12] font-bold",
            beside ? "line-clamp-2" : tall ? "line-clamp-3" : "truncate",
          )}
          style={{ fontSize: tall ? "2.1em" : "1.5em" }}
        >
          {title}
        </p>
      </div>
      {logo && <img src={logo} alt="" className="shrink-0" style={{ height: "2.4em" }} />}
    </div>
  );
  return (
    <div
      data-theme="light"
      style={
        {
          width: `${width}mm`,
          height: `${height}mm`,
          padding: `${edge}mm`,
          fontSize: `${word}mm`,
        } as CSSProperties
      }
      className={cn(
        "flex overflow-hidden bg-white font-sans text-black",
        beside ? "items-center gap-[0.9em]" : "flex-col",
        className,
      )}
    >
      {beside && typeof drawn !== "string" && (
        <CodeDrawing
          drawn={drawn}
          edge={false}
          label={words.picture(names[code.kind], code.value)}
          className="shrink-0"
          style={{ width: `${side}mm`, height: `${side}mm` }}
        />
      )}
      {beside ? (
        <div className="flex h-full min-w-0 flex-1 flex-col">
          {head}
          {shown.length > 0 && (
            <dl className="m-0 mt-[0.35em] border-black border-t-[0.12em] pt-[0.3em] leading-[1.35]">
              {shown.map((fact) => (
                <div key={fact.label} className="flex gap-[0.6em]">
                  <dt className="min-w-0 truncate">{fact.label}</dt>
                  <dd className="m-0 ms-auto max-w-[70%] shrink-0 truncate text-end font-semibold">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <div className={cn("mt-auto", code.text && "text-[1.15em] font-semibold")}>{value}</div>
        </div>
      ) : (
        <>
          {head}
          {shown.length > 0 && (
            <dl
              className={cn(
                "m-0 mt-[0.5em] grid border-black border-t-[0.2em] leading-[1.2]",
                tall ? "grid-cols-2" : "grid-cols-3",
              )}
            >
              {shown.map((fact) => (
                <div
                  key={fact.label}
                  className="min-w-0 border-black border-b-[0.05em] py-[0.35em] pe-[0.8em]"
                >
                  <dt style={{ fontSize: "0.8em" }}>{fact.label}</dt>
                  <dd
                    className="m-0 truncate font-semibold"
                    style={{ fontSize: tall ? "1.25em" : "1em" }}
                  >
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {typeof drawn !== "string" && (
            <div className="mt-auto flex flex-col items-center gap-[0.3em] text-center">
              <CodeDrawing
                drawn={drawn}
                edge={!square}
                label={words.picture(names[code.kind], code.value)}
                style={
                  square
                    ? { width: `${side}mm`, height: `${side}mm` }
                    : { width: `${(drawn.width + drawn.quiet * 2) * bar}mm` }
                }
              />
              {drawn.letters.length === 0 && value}
            </div>
          )}
        </>
      )}
      {typeof drawn === "string" && (
        <p className="m-0 mt-auto self-end leading-[1.2]" style={{ fontSize: "0.85em" }}>
          {drawn}
        </p>
      )}
    </div>
  );
}
