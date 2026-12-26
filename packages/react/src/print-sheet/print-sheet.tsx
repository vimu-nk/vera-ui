import { MagnifyingGlassMinus, MagnifyingGlassPlus, Printer } from "@phosphor-icons/react";
import {
  Children,
  type CSSProperties,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { paperOf } from "../lib/locale";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { type Measured, type Portion, paginate } from "./pages";
import { usePaper } from "./paper";
import { PageBreak, RowsContext } from "./print-table";
import { printSheetWords } from "./words";

/** Width and height standing up, in millimeters. */
const PAPER = { a4: [210, 297], a5: [148, 210], letter: [215.9, 279.4] } as const;
/** Browsers count 96 pixels to an inch. */
const MM = 96 / 25.4;
/** Space between two parts of the document. */
const GAP = 6;
const STEPS = [0.5, 0.75, 1, 1.25, 1.5] as const;

export interface PrintSheetProps {
  /** What it is: "Invoice INV-2041". Names the preview, and the file when saved as PDF. */
  title: string;
  /** The parts of the document, one under the other. Each stays whole; a Print Table can go on. */
  children: ReactNode;
  /** The paper people print on. @default the FormatProvider's, else the region's: Letter in the US, A4 in most places */
  size?: keyof typeof PAPER;
  /** Upright, or on its side for wide tables. @default "portrait" */
  orientation?: "portrait" | "landscape";
  /** The white edge, in millimeters. @default 15 */
  margin?: number;
  /** A short line on top of every page after the first: the number of the document. */
  runningHeader?: ReactNode;
  /** At the bottom of every page, beside the page number: who it is from. */
  footer?: ReactNode;
  /** Your own words for the page number. @default (page, pages) => `Page ${page} of ${pages}` */
  pageNumber?: (page: number, pages: number) => string;
  /** More buttons beside Print, such as Download or Email. */
  actions?: ReactNode;
  /** @default "Print" */
  printLabel?: string;
  className?: string;
}

/**
 * A document laid out on paper, shown exactly as it will print. Parts that do not fit go to the
 * next page whole, long tables go on with their header again, and every page has its number. The
 * paper stays white in the dark theme. Printing, also with Ctrl P, prints the document and
 * nothing else of the app.
 */
export function PrintSheet({
  title,
  children,
  size: given,
  orientation = "portrait",
  margin = 15,
  runningHeader,
  footer,
  pageNumber: ownNumber,
  actions,
  printLabel,
  className,
}: PrintSheetProps): ReactElement {
  const words = useWords("printSheet", printSheetWords);
  const pageNumber = ownNumber ?? words.pageNumber;
  const settings = useFormat();
  const size = given ?? settings.paper ?? paperOf(settings.locale);
  const [short, long] = PAPER[size];
  const width = orientation === "portrait" ? short : long;
  const height = orientation === "portrait" ? long : short;
  const inside = width - margin * 2;

  // A Page Break is not a part itself: it belongs to the one after it.
  const parts = useMemo(() => {
    const list: { node: ReactNode; breakBefore: boolean }[] = [];
    let turn = false;
    for (const child of Children.toArray(children)) {
      if (isValidElement(child) && child.type === PageBreak) {
        turn = true;
        continue;
      }
      list.push({ node: child, breakBefore: turn });
      turn = false;
    }
    return list;
  }, [children]);

  const ruler = useRef<HTMLDivElement>(null);
  const sheets = useRef<HTMLOListElement>(null);
  const [pages, setPages] = useState<Portion[][]>([]);
  const breaks = parts.map((part) => part.breakBefore).join();
  const measure = useCallback(() => {
    const box = ruler.current;
    if (!box) return;
    const tall = (el: Element | null | undefined) => el?.getBoundingClientRect().height ?? 0;
    const turns = breaks.split(",");
    const measured = [...box.querySelectorAll<HTMLElement>(":scope > [data-print-part]")].map(
      (el, index): Measured => {
        const table = el.querySelector<HTMLElement>(":scope > [data-print-table]");
        return {
          height: tall(el),
          breakBefore: turns[index] === "true",
          table: table
            ? {
                head: tall(table.querySelector("[data-print-head]")),
                rows: [...table.querySelectorAll("[data-print-row]")].map(tall),
                foot: [...table.querySelectorAll("[data-print-foot]")].reduce(
                  (sum, row) => sum + tall(row),
                  0,
                ),
              }
            : undefined,
        };
      },
    );
    const top = tall(box.querySelector(":scope > [data-print-top]"));
    const bottom = tall(box.querySelector(":scope > [data-print-bottom]"));
    const room = (height - margin * 2) * MM - top - bottom - 1;
    const next = paginate(measured, room, GAP * MM);
    setPages((before) => (JSON.stringify(before) === JSON.stringify(next) ? before : next));
  }, [breaks, height, margin]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: new content has new heights
  useLayoutEffect(measure, [measure, children, footer, runningHeader]);
  useEffect(() => {
    const box = ruler.current;
    if (!box) return;
    // Fonts and pictures arrive later and change the heights.
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [measure]);

  usePaper(sheets, title, width, height);

  const [desk, room] = useWidth<HTMLElement>();
  const fit = room === 0 ? 1 : Math.min(1, (room - (room < 600 ? 24 : 64)) / (width * MM));
  const [chosen, setChosen] = useState<number | null>(null);
  const zoom = chosen ?? fit;
  const smaller = [...STEPS].reverse().find((step) => step < zoom - 0.01);
  const bigger = STEPS.find((step) => step > zoom + 0.01);

  const text = "type-body-compact-01 text-paper-text";
  const foot = (page: number, count: number) => (
    <div className="flex items-end justify-between gap-4 pt-[4mm] type-helper-01 text-paper-muted">
      <div className="min-w-0">{footer}</div>
      <div className="shrink-0 tabular-nums">{pageNumber(page, count)}</div>
    </div>
  );
  const top = runningHeader && (
    <div className="mb-[5mm] flex items-center justify-between gap-4 border-b border-paper-line pb-[2mm] type-helper-01 text-paper-muted">
      {runningHeader}
    </div>
  );

  return (
    <section
      aria-label={title}
      className={cn(
        "flex min-h-0 min-w-0 flex-col overflow-hidden rounded-container border border-paper-border bg-paper-desk",
        className,
      )}
    >
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-paper-border bg-paper-background px-4 py-2">
        <span className="type-body-compact-01 text-paper-muted tabular-nums">
          {words.pages(pages.length, size === "letter" ? words.letter : size.toUpperCase())}
        </span>
        <div className="ms-auto flex items-center gap-1">
          <IconButton
            icon={MagnifyingGlassMinus}
            label={words.zoomOut}
            disabled={smaller === undefined}
            onClick={() => smaller && setChosen(smaller)}
          />
          <Button
            variant="ghost"
            onClick={() => setChosen(null)}
            aria-label={words.fitToWidth(`${Math.round(zoom * 100)}%`)}
            className="min-w-14 tabular-nums"
          >
            {Math.round(zoom * 100)}%
          </Button>
          <IconButton
            icon={MagnifyingGlassPlus}
            label={words.zoomIn}
            disabled={bigger === undefined}
            onClick={() => bigger && setChosen(bigger)}
          />
        </div>
        {actions}
        <Button onClick={() => window.print()} startIcon={<Icon icon={Printer} />}>
          {printLabel ?? words.print}
        </Button>
      </div>
      <section
        ref={desk}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a part that scrolls needs the keyboard
        tabIndex={0}
        aria-label={words.previewOf(title)}
        className="relative min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
      >
        {/* Everything once in full, out of sight, to know how tall each part is. */}
        <div aria-hidden="true" inert className="absolute size-0 overflow-hidden">
          <div ref={ruler} data-theme="light" style={{ width: `${inside}mm` }} className={text}>
            {top && (
              <div data-print-top="" className="flow-root">
                {top}
              </div>
            )}
            {parts.map((part, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: parts of a document only have a place
              <div key={index} data-print-part="" className="flow-root">
                {part.node}
              </div>
            ))}
            <div data-print-bottom="" className="flow-root">
              {foot(1, Math.max(1, pages.length))}
            </div>
          </div>
        </div>
        <ol
          ref={sheets}
          style={{ zoom } as CSSProperties}
          className="m-0 flex w-max min-w-full list-none flex-col items-center gap-6 px-3 py-6"
        >
          {pages.map((portions, index) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: pages only have a place
              key={index}
              data-print-page=""
              data-theme="light"
              aria-label={pageNumber(index + 1, pages.length)}
              style={{ width: `${width}mm`, height: `${height}mm`, padding: `${margin}mm` }}
              className={cn(
                text,
                "flex shrink-0 flex-col overflow-hidden border border-paper-border bg-paper-background shadow-raised",
              )}
            >
              {index > 0 && top}
              <div className="min-h-0 flex-1">
                {portions.map((portion, place) => (
                  <div
                    key={`${portion.part}-${portion.from}`}
                    className="flow-root"
                    style={{ marginTop: place === 0 ? 0 : `${GAP}mm` }}
                  >
                    <RowsContext value={portion}>{parts[portion.part]?.node}</RowsContext>
                  </div>
                ))}
              </div>
              {foot(index + 1, pages.length)}
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}
