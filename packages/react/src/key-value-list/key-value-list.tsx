import type { ReactElement, ReactNode } from "react";
import { CopyButton } from "../copy-button/copy-button";
import { EmptyValue } from "../formatted-value/formatted-value";
import { InfoTip } from "../info-tip/info-tip";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { keyValueListWords } from "./words";

export interface KeyValueItem {
  /** What the value is, in Title Case: "Start Date". */
  label: string;
  /** Text, or any part: a Lozenge, a Person, a Formatted Value. Nothing shows a dash. */
  value: ReactNode;
  /** Adds a Copy button that copies this text. */
  copy?: string;
  /** Explains the label, behind an (i) button. */
  info?: ReactNode;
  /** Takes the whole row, for an address or a note. */
  wide?: boolean;
  /** What screen readers hear when there is no value. @default "Not set" */
  emptyLabel?: string;
}

export interface KeyValueListProps {
  /** The facts, in the order people look for them. */
  items: readonly KeyValueItem[];
  /** The most columns to use. Narrow spaces use fewer. @default 1 */
  columns?: 1 | 2 | 3 | 4;
  /**
   * `stacked` puts the label above its value. `beside` puts them on one line, for side panels
   * and summaries. @default "stacked"
   */
  layout?: "stacked" | "beside";
  className?: string;
}

const COLUMNS = {
  1: "",
  2: "@md:grid-cols-2",
  3: "@md:grid-cols-2 @2xl:grid-cols-3",
  4: "@md:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4",
};

function isEmpty(value: ReactNode): boolean {
  return value === null || value === undefined || value === "" || typeof value === "boolean";
}

/**
 * The facts about one record: a label and its value, in one to four columns that follow the
 * space they have. A missing value is a dash that reads as "Not set", never a gap.
 */
export function KeyValueList({
  items,
  columns = 1,
  layout = "stacked",
  className,
}: KeyValueListProps): ReactElement {
  const words = useWords("keyValueList", keyValueListWords);
  const beside = layout === "beside";
  return (
    <div className={cn("@container w-full min-w-0", className)}>
      <dl
        className={cn(
          "grid grid-cols-1 gap-x-8",
          beside ? "gap-y-0" : "gap-y-4 compact:gap-y-3",
          COLUMNS[columns],
        )}
      >
        {items.map((item) => (
          <div
            key={item.label}
            className={cn(
              "min-w-0",
              item.wide && "col-span-full",
              beside &&
                "flex items-baseline justify-between gap-4 border-b border-fact-divider py-2 compact:py-1.5",
              beside && columns === 1 && "last:border-b-0",
            )}
          >
            <dt
              className={cn(
                "flex items-center gap-1 type-label-01 text-fact-label",
                beside && "shrink-0 type-body-compact-01",
              )}
            >
              {item.label}
              {item.info && (
                <InfoTip label={words.about(item.label)} className="-my-1">
                  {item.info}
                </InfoTip>
              )}
            </dt>
            <dd
              className={cn(
                "flex min-w-0 items-center gap-1 type-body-compact-01 text-fact-value tabular-nums",
                beside ? "justify-end text-end" : "mt-1 min-h-5",
              )}
            >
              {isEmpty(item.value) ? (
                <EmptyValue label={item.emptyLabel} />
              ) : (
                <>
                  <span className="min-w-0 break-words">{item.value}</span>
                  {item.copy !== undefined && (
                    <CopyButton
                      iconOnly
                      size="sm"
                      value={item.copy}
                      label={words.copy(item.label)}
                      className="-my-1 size-6"
                    />
                  )}
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
