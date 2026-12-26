import { CaretDown, CaretRight } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useId, useState } from "react";
import { useFormat } from "../formatted-value/format-provider";
import {
  EmptyValue,
  type FormatValueOptions,
  formatValue,
} from "../formatted-value/formatted-value";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { type GoodDirection, Trend } from "../trend/trend";
import { measureTreeWords } from "./words";

/** How a measure joins the ones before it to make the measure above. */
export type MeasureSign = "+" | "−" | "×" | "÷";

export interface MeasureNode {
  id: string;
  /** In Title Case: "Revenue per Container". */
  label: string;
  value: number | null;
  format?: FormatValueOptions;
  /** The change on the period before: 0.04 is up 4%. */
  change?: number | null;
  /** Whether up or down is good news, for the color of the change. @default "up" */
  goodWhen?: GoodDirection;
  /** A few more words. */
  note?: ReactNode;
  /** How it joins the measures before it. Not for the first. @default "+" */
  sign?: MeasureSign;
  /** What it is made of. */
  children?: readonly MeasureNode[];
}

export interface MeasureTreeProps {
  /** In Title Case: "What Makes Our Margin". */
  label: string;
  /** The measure at the top, with everything it is made of. */
  root: MeasureNode;
  /** What the changes are compared with: "on November". */
  comparison?: string;
  /** The ids that start closed. */
  defaultClosed?: readonly string[];
  /** Makes each measure a button. */
  onSelect?: (node: MeasureNode) => void;
  /** A tree with branches, or a list with steps. @default "auto": side by side where there is room, else a list with steps in */
  layout?: "auto" | "tree" | "list";
  className?: string;
}

const SPOKEN = {
  "+": "plus",
  "−": "minus",
  "×": "times",
  "÷": "dividedBy",
} as const satisfies Record<MeasureSign, string>;

/** Enough for a card and the lines after it. */
const LEVEL = 248;

const depthOf = (node: MeasureNode): number =>
  1 + Math.max(0, ...(node.children ?? []).map(depthOf));

/**
 * One number and what it is made of, step by step, so people can walk from "margin is down" to
 * the part that did it. The signs say how the parts add up.
 */
export function MeasureTree({
  label,
  root,
  comparison,
  defaultClosed = [],
  onSelect,
  layout = "auto",
  className,
}: MeasureTreeProps): ReactElement {
  const words = useWords("measureTree", measureTreeWords);
  const [box, width] = useWidth<HTMLElement>();
  const [closed, setClosed] = useState<ReadonlySet<string>>(() => new Set(defaultClosed));
  const list =
    layout === "list" || (layout === "auto" && width > 0 && width < depthOf(root) * LEVEL - 40);
  const toggle = (id: string) =>
    setClosed((now) => {
      const next = new Set(now);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const branch = (nodes: readonly MeasureNode[], top = false): ReactElement => (
    <ul
      aria-label={top ? label : undefined}
      className={cn("m-0 flex list-none flex-col p-0", !list && "justify-center")}
    >
      {nodes.map((node, i) => {
        const parts = node.children ?? [];
        const open = parts.length > 0 && !closed.has(node.id);
        const only = nodes.length === 1;
        return (
          <li
            key={node.id}
            className={cn(
              "relative",
              list ? cn(!top && "ps-7") : "flex items-center",
              !list && !top && "py-1.5 ps-8",
              list && !top && "pt-2",
            )}
          >
            {!top && (
              <>
                {/* The trunk, cut off at the first and the last part. */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute w-px bg-driver-line",
                    list
                      ? cn(
                          "start-3 top-0",
                          i === nodes.length - 1 ? "h-[calc(0.5rem+1.75rem)]" : "bottom-0",
                        )
                      : cn(
                          "start-3",
                          only ? "hidden" : "",
                          i === 0 ? "top-1/2" : "top-0",
                          i === nodes.length - 1 ? "bottom-1/2" : "bottom-0",
                        ),
                  )}
                />
                <span
                  aria-hidden
                  className={cn(
                    "absolute h-px bg-driver-line",
                    list
                      ? "start-3 top-[calc(0.5rem+1.75rem)] w-4"
                      : cn("top-1/2", only ? "start-0 w-8" : "start-3 w-5"),
                  )}
                />
                {i > 0 && (
                  <span
                    className={cn(
                      "absolute z-1 flex size-5 items-center justify-center rounded-full bg-driver-sign-background type-label-01 font-semibold text-driver-sign-text",
                      "start-3 -translate-x-1/2",
                      list ? "top-[calc(0.5rem+1.125rem)]" : "top-0 -translate-y-1/2",
                    )}
                  >
                    <span aria-hidden>{node.sign ?? "+"}</span>
                    <span className="sr-only">{words[SPOKEN[node.sign ?? "+"]]}</span>
                  </span>
                )}
              </>
            )}
            <Measure
              node={node}
              open={open}
              list={list}
              comparison={top ? comparison : undefined}
              onToggle={parts.length > 0 ? () => toggle(node.id) : undefined}
              onSelect={onSelect}
            />
            {open && !list && (
              <span aria-hidden className={cn("-me-3 h-px w-6 shrink-0 bg-driver-line")} />
            )}
            {open && branch(parts)}
          </li>
        );
      })}
    </ul>
  );
  return (
    <section
      ref={box}
      aria-label={label}
      className={cn("min-w-0 overflow-x-auto p-0.5", className)}
    >
      {branch([root], true)}
    </section>
  );
}

function Measure({
  node,
  open,
  list,
  comparison,
  onToggle,
  onSelect,
}: {
  node: MeasureNode;
  open: boolean;
  list: boolean;
  comparison?: string;
  onToggle?: () => void;
  onSelect?: (node: MeasureNode) => void;
}): ReactElement {
  const words = useWords("measureTree", measureTreeWords);
  const settings = useFormat();
  const id = useId();
  const inside = (
    <>
      <span id={id} className="block type-label-01 text-driver-label">
        {node.label}
      </span>
      <span className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="type-heading-02 text-driver-value tabular-nums">
          {node.value === null ? (
            <EmptyValue label={words.noData} />
          ) : (
            formatValue(node.value, node.format, settings)
          )}
        </span>
        {node.change !== undefined && (
          <Trend
            size="sm"
            change={node.change}
            goodWhen={node.goodWhen}
            comparison={comparison}
            emptyText={words.new}
          />
        )}
      </span>
      {node.note && (
        <span className="mt-0.5 block type-helper-01 text-driver-note">{node.note}</span>
      )}
    </>
  );
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-start gap-1 rounded-driver border border-driver-border bg-driver-background shadow-raised",
        list ? "w-full" : "w-max max-w-56 min-w-40",
      )}
    >
      {onSelect ? (
        <button
          type="button"
          onClick={() => onSelect(node)}
          className="min-w-0 flex-1 cursor-pointer rounded-driver px-3 py-2 text-start outline-none transition-colors duration-fast-01 hover:bg-driver-background-hover focus-visible:outline-2 focus-visible:outline-focus"
        >
          {inside}
        </button>
      ) : (
        <div className="min-w-0 flex-1 px-3 py-2">{inside}</div>
      )}
      {onToggle && (
        <button
          type="button"
          aria-expanded={open}
          aria-label={words.partsOf(node.label)}
          onClick={onToggle}
          className="m-1 ms-0 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-control text-driver-note outline-none hover:bg-driver-background-hover focus-visible:outline-2 focus-visible:outline-focus"
        >
          <Icon icon={open ? CaretDown : CaretRight} size={14} weight="bold" />
        </button>
      )}
    </div>
  );
}
