import { Printer } from "@phosphor-icons/react";
import { Button, Icon, NumberInput, SectionMessage, useFormat } from "@vera-ui/react";
import { cn, hint, usePaper, useWidth, useWords } from "@vera-ui/react/kit";
import { type ReactElement, useRef, useState } from "react";
import { labelSheetWords } from "../words";
import { CodeLabel, checkLabel, type LabelContent, type LabelSize, sizeOf } from "./code-label";

/** A sheet of paper with stickers on it. All sizes in millimeters. */
export interface StickerPaper {
  /** In Title Case: "24 on A4". */
  name: string;
  /** Width and height of the paper. */
  paper: readonly [number, number];
  /** How many stickers stand side by side. */
  columns: number;
  /** How many stand below each other. */
  rows: number;
  /** Width and height of one sticker. */
  label: readonly [number, number];
  /** From the edge of the paper to the first sticker: from the left and from the top. */
  start: readonly [number, number];
  /** Between two stickers: sideways and down. */
  gap?: readonly [number, number];
}

/** The sheets that office stores sell most. Check yours on the packet, and pass your own if needed. */
export const stickerPapers = {
  a4x24: {
    name: "24 on A4",
    paper: [210, 297],
    columns: 3,
    rows: 8,
    label: [70, 37],
    start: [0, 0.5],
  },
  a4x21: {
    name: "21 on A4",
    paper: [210, 297],
    columns: 3,
    rows: 7,
    label: [63.5, 38.1],
    start: [7.25, 15.15],
    gap: [2.5, 0],
  },
  a4x14: {
    name: "14 on A4",
    paper: [210, 297],
    columns: 2,
    rows: 7,
    label: [99.1, 38.1],
    start: [4.65, 15.15],
    gap: [2.5, 0],
  },
  letter30: {
    name: "30 on Letter",
    paper: [215.9, 279.4],
    columns: 3,
    rows: 10,
    label: [66.7, 25.4],
    start: [4.8, 12.7],
    gap: [3.1, 0],
  },
} as const satisfies Record<string, StickerPaper>;

export interface LabelSheetProps {
  /** Names the job, in Title Case: "Asset Labels". Also names the file when saved as PDF. */
  title: string;
  /** What to print, one entry for each thing. */
  labels: readonly (LabelContent & { id: string })[];
  /** For a label printer: each label is a page of its own, in this size. @default "shelf" */
  size?: LabelSize;
  /** For a normal printer: the sheet with stickers. Its stickers set the size of the labels. */
  paper?: StickerPaper;
  /** How many of each to start with. @default 1 */
  defaultCopies?: number;
  className?: string;
}

const MM = 96 / 25.4;

/**
 * Prints labels at their real size, on a label printer or on sheets with stickers. When the first
 * stickers of a sheet are already used, people press the place where printing should start.
 */
export function LabelSheet({
  title,
  labels,
  size = "shelf",
  paper,
  defaultCopies = 1,
  className,
}: LabelSheetProps): ReactElement {
  const settings = useFormat();
  const words = useWords("labelSheet", labelSheetWords);
  const [copies, setCopies] = useState(defaultCopies);
  const [start, setStart] = useState(0);
  const [desk, room] = useWidth<HTMLElement>();
  const pages = useRef<HTMLOListElement>(null);
  const labelSize = paper ? paper.label : size;
  const [width, height] = paper ? paper.paper : sizeOf(size);
  usePaper(pages, title, width, height);

  const all = labels.flatMap((label) =>
    Array.from({ length: copies }, (_, copy) => ({ ...label, key: `${label.id}-${copy}` })),
  );
  const perPage = paper ? paper.columns * paper.rows : 1;
  const skip = paper ? Math.min(start, perPage - 1) : 0;
  const count = Math.ceil((all.length + skip) / perPage);
  const problems = labels.flatMap((label) => {
    const problem = checkLabel(label, labelSize, settings);
    return problem ? [{ label, problem }] : [];
  });

  const fit = room === 0 ? 0.5 : (room - 32) / (width * MM);
  // Labels show at their real size when they fit. Sheets are shown whole.
  const zoom = paper ? Math.min(fit, 0.9) : Math.min(fit, 1.25);
  const place = (index: number) => {
    if (!paper) return undefined;
    const [gapX, gapY] = paper.gap ?? [0, 0];
    const column = index % paper.columns;
    const row = Math.floor(index / paper.columns);
    return {
      left: `${paper.start[0] + column * (paper.label[0] + gapX)}mm`,
      top: `${paper.start[1] + row * (paper.label[1] + gapY)}mm`,
      width: `${paper.label[0]}mm`,
      height: `${paper.label[1]}mm`,
    };
  };

  return (
    <section
      aria-label={title}
      className={cn(
        "flex min-h-0 min-w-0 flex-col overflow-hidden rounded-container border border-paper-border bg-paper-desk",
        className,
      )}
    >
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-paper-border bg-paper-background px-4 py-2">
        <span className="type-body-compact-01 text-paper-muted tabular-nums">
          {words.labels(all.length)}
          {paper && `, ${words.sheets(count, paper.name)}`}
        </span>
        <div className="ms-auto flex items-center gap-3">
          <span className="flex items-center gap-2 type-body-compact-01 text-paper-muted">
            <span aria-hidden>{words.copies}</span>
            <NumberInput
              aria-label={words.copiesOfEach}
              value={copies}
              min={1}
              max={99}
              onValueChange={(next) => setCopies(next ?? 1)}
              width={2}
            />
          </span>
          <Button
            startIcon={<Icon icon={Printer} />}
            disabled={all.length === 0}
            onClick={() => window.print()}
          >
            {words.print}
          </Button>
        </div>
      </div>
      {problems[0] && (
        <div className="shrink-0 border-b border-paper-border bg-paper-background px-4 py-3">
          <SectionMessage
            tone="warning"
            headingLevel={3}
            title={
              problems.length === 1
                ? words.willNotScan(problems[0].label.title)
                : words.someWillNotScan(problems.length)
            }
          >
            {problems[0].problem}
          </SectionMessage>
        </div>
      )}
      <section
        ref={desk}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a part that scrolls needs the keyboard
        tabIndex={0}
        aria-label={words.preview(title)}
        className="min-h-0 flex-1 overflow-auto p-4 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
      >
        <ol
          ref={pages}
          className={cn(
            "m-0 flex list-none gap-4 p-0",
            paper ? "flex-col items-center" : "flex-wrap justify-center",
          )}
        >
          {Array.from({ length: count }, (_, page) => {
            const from = page * perPage - skip;
            return (
              <li
                // biome-ignore lint/suspicious/noArrayIndexKey: pages only have a place
                key={page}
                style={{ zoom }}
                className="shrink-0"
              >
                <div
                  data-print-page=""
                  data-theme="light"
                  className="relative overflow-hidden rounded-[2px] bg-white text-black shadow-raised"
                  style={{ width: `${width}mm`, height: `${height}mm` }}
                >
                  {Array.from({ length: perPage }, (_, index) => {
                    const label = all[from + index];
                    const key = index;
                    if (!paper) return label && <CodeLabel {...label} key={key} size={labelSize} />;
                    return (
                      <div key={key} className="absolute" style={place(index)}>
                        {label && from + index >= 0 && (
                          <CodeLabel {...label} size={labelSize} className="absolute inset-0" />
                        )}
                        {page === 0 && (
                          <button
                            type="button"
                            aria-label={words.startAt(index + 1)}
                            aria-pressed={index === skip}
                            onClick={() => setStart(index)}
                            className={cn(
                              "group/start absolute inset-0 cursor-pointer border border-dashed border-gray-200 bg-transparent print:hidden",
                              "hover:border-2 hover:border-blue-700 hover:border-solid",
                              "outline-none focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-blue-700",
                              index < skip && "bg-gray-100",
                            )}
                            {...hint(index === skip ? undefined : words.startHere)}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </section>
  );
}
