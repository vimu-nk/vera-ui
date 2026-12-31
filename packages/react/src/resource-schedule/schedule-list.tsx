import { CaretRight, Warning } from "@phosphor-icons/react";
import { type ReactElement, type RefObject, useState } from "react";
import { EmptyState } from "../empty-state/empty-state";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { barLook } from "../schedule/bar";
import type { Clock } from "../schedule/clock";
import { isAllDay, type ScheduleItem, type Span } from "../schedule/items";
import type { WhenBusy } from "../schedule/judge";
import { scheduleWords } from "../schedule/words";
import { Select } from "../select/select";
import type { ScheduleResource } from "./resource-schedule";
import { resourceScheduleWords } from "./words";

interface ScheduleListProps<Item extends ScheduleItem> {
  resources: readonly ScheduleResource[];
  resourceLabel: string;
  rows: readonly { resource: ScheduleResource }[];
  bars: readonly { item: Item; span: Span; row: number; clashes: readonly Item[] }[];
  clock: Clock;
  whenBusy: WhenBusy;
  onOpen: (id: string) => void;
  body: RefObject<HTMLDivElement | null>;
}

/** The schedule on a phone: one day as a list, for everyone or for one row. */
export function ScheduleList<Item extends ScheduleItem>({
  resources,
  resourceLabel,
  rows,
  bars,
  clock,
  whenBusy,
  onOpen,
  body,
}: ScheduleListProps<Item>): ReactElement {
  const words = useWords("resourceSchedule", resourceScheduleWords);
  const shared = useWords("schedule", scheduleWords);
  const [only, setOnly] = useState("all");
  const shown = rows
    .map((row, i) => ({ ...row, bars: bars.filter((each) => each.row === i) }))
    .filter((row) => (only === "all" ? row.bars.length > 0 : row.resource.id === only));
  return (
    <div ref={body}>
      {resources.length > 1 && (
        <Select
          aria-label={resourceLabel}
          className="mb-3 w-full"
          value={only}
          onValueChange={(next) => setOnly(next as string)}
          items={[
            { value: "all", label: words.every(resourceLabel) },
            ...resources.map((each) => ({ value: each.id, label: each.name })),
          ]}
        />
      )}
      {shown.every((row) => row.bars.length === 0) ? (
        <EmptyState size="sm" title={words.nothingPlanned} headingLevel={4}>
          {words.nothingPlannedText}
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-4">
          {shown.map((row) => (
            <section key={row.resource.id} aria-label={row.resource.name}>
              <h4 className="m-0 mb-1.5 type-heading-compact-01 text-schedule-title">
                {row.resource.name}
              </h4>
              <ul className="m-0 flex list-none flex-col divide-y divide-schedule-line overflow-hidden rounded-schedule border border-schedule-border bg-schedule-background p-0">
                {row.bars.map(({ item, span, clashes }) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      data-item={item.id}
                      aria-haspopup="dialog"
                      onClick={() => onOpen(item.id)}
                      className="flex w-full cursor-pointer items-center gap-3 bg-transparent px-3 py-2.5 text-start outline-none hover:bg-schedule-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                    >
                      <span className="w-16 shrink-0 whitespace-nowrap type-label-01 text-schedule-text tabular-nums">
                        {isAllDay(item) ? (
                          words.allDay
                        ) : (
                          <>
                            <span className="block font-medium text-schedule-title">
                              {clock.time(span.from)}
                            </span>
                            {clock.time(span.to)}
                          </>
                        )}
                      </span>
                      <span aria-hidden className={cn("size-3 shrink-0", barLook(item))} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate type-body-compact-01 font-medium text-schedule-title">
                          {item.title}
                        </span>
                        {item.note && (
                          <span className="block truncate type-helper-01 text-schedule-text">
                            {item.note}
                          </span>
                        )}
                        {whenBusy !== "allow" && clashes.length > 0 && (
                          <span className="flex items-center gap-1 type-helper-01 text-schedule-clash-text">
                            <Icon icon={Warning} size="sm" weight="fill" />
                            {shared.overlaps(clashes[0]?.title ?? "")}
                          </span>
                        )}
                      </span>
                      <Icon icon={CaretRight} size="sm" className="text-schedule-text" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
