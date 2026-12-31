import { Button } from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import { type ReactElement, useId, useState } from "react";
import { CallNode } from "../lib/track";
import { vesselScheduleWords } from "../words";
import { sayCall } from "./call-details";
import type { ReadSailing } from "./sailings";
import { CallWords, callKey, type ScheduleViewProps } from "./schedule-table";

/** The schedule on a phone: vessel by vessel, first only what is near. */
export function SailingList({
  label,
  rows,
  ...rest
}: Omit<ScheduleViewProps, "stops" | "now">): ReactElement {
  return (
    <ul
      aria-label={label}
      className="m-0 flex list-none flex-col divide-y divide-schedule-line-strong rounded-schedule border border-schedule-border bg-schedule-background p-0 tabular-nums"
    >
      {rows.map((row) => (
        <Vessel key={row.sailing.id} row={row} {...rest} />
      ))}
    </ul>
  );
}

function Vessel({
  row,
  clockOf,
  opened,
  onOpen,
  name,
}: Pick<ScheduleViewProps, "clockOf" | "opened" | "onOpen" | "name"> & {
  row: ReadSailing;
}): ReactElement {
  const words = useWords("vesselSchedule", vesselScheduleWords);
  const [all, setAll] = useState(false);
  const id = useId();
  const off = Boolean(row.sailing.canceled);
  const at = row.calls.findIndex((each) => each.state === "here" || each.state === "next");
  const first = off ? 0 : Math.max(0, (at < 0 ? row.calls.length : at) - 1);
  const last = off ? 0 : first + 3;
  const shown = row.calls
    .map((read, index) => ({ read, index, column: 0 }))
    .filter(({ index }) => all || (index >= first && index < last));
  const more = row.calls.length > Math.min(last, row.calls.length) - first;
  return (
    <li className="px-3 pt-3 pb-2">
      {name(row)}
      <ul id={id} className="mx-0 mt-2 mb-0 list-none p-0">
        {shown.map((placed, i) => {
          const { read } = placed;
          const key = callKey(row, placed);
          const clock = clockOf(read.call.timeZone);
          return (
            <li key={key} className="relative">
              {i < shown.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute top-5 left-[11px] h-full w-0.5",
                    !off && read.state === "done" ? "bg-chart-categorical-01" : "bg-meter-track",
                  )}
                />
              )}
              <button
                type="button"
                data-call={key}
                aria-haspopup="dialog"
                onClick={() => onOpen(row, placed)}
                className={cn(
                  "flex w-full cursor-pointer gap-3 rounded-event bg-transparent py-2 text-start outline-none focus-visible:outline-2 focus-visible:outline-focus",
                  opened === key && "bg-schedule-background-hover",
                )}
              >
                <span className="sr-only">{sayCall(row, placed, clock, words)}</span>
                <span aria-hidden className="flex size-6 shrink-0 items-center justify-center">
                  <CallNode
                    state={off ? "skipped" : read.state}
                    className={cn(
                      "size-5",
                      read.state === "here" && "size-7",
                      (off || read.state !== "done") && "bg-schedule-background",
                    )}
                  />
                </span>
                <span aria-hidden className="flex min-w-0 flex-1 justify-between gap-3">
                  <span
                    className={cn(
                      "type-body-compact-01 leading-6",
                      off || read.state === "skipped"
                        ? "text-schedule-text line-through"
                        : "text-schedule-title",
                    )}
                  >
                    {read.call.name ?? read.call.code}
                    {read.call.change === "extra" && (
                      <span className="block type-label-01 text-schedule-text">
                        {words.extraCall}
                      </span>
                    )}
                  </span>
                  <span className="flex flex-col items-end pt-1">
                    <CallWords row={row} placed={placed} clock={clock} />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {more && (
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={all}
          aria-controls={id}
          onClick={() => setAll(!all)}
          className="-ms-2"
        >
          {all ? words.showLess : words.showAll(row.calls.length)}
        </Button>
      )}
    </li>
  );
}
