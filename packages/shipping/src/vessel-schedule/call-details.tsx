import { Popover, PopoverContent } from "@vera-ui/react";
import { cn, makeClock, toDay } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useState } from "react";
import { type CallTime, momentOf } from "../lib/calls";
import { CallChip } from "../lib/track";
import type { PlacedCall, ReadSailing } from "./sailings";

export interface OpenCall {
  row: ReadSailing;
  placed: PlacedCall;
}

/** Writes moments on the clock of a port. */
export function portClock(locale: string, timeZone?: string) {
  const clock = makeClock(locale, timeZone);
  return {
    clock,
    short: (at: number) => `${clock.shortDay(toDay(at, clock.timeZone))}, ${clock.time(at)}`,
  };
}
export type PortClock = ReturnType<typeof portClock>;

/** "in New York, planned Dec 21, 11:30 AM, expected Dec 22, 1:30 AM, 14 h Late" */
export function sayCall({ sailing, status }: ReadSailing, { read }: PlacedCall, clock: PortClock) {
  const { call, state, words } = read;
  const plan = clock.short(momentOf(call.arrive.planned));
  const off = Boolean(sailing.canceled);
  return [
    `${sailing.vessel} in ${call.name ?? call.code}`,
    off
      ? `${status.words}, was planned ${plan}`
      : state === "skipped"
        ? `Skipped, was planned ${plan}`
        : `${call.arrive.actual !== undefined ? "arrived" : "expected"} ${clock.short(read.arrive)}`,
    !off && state !== "skipped" && words !== "On Time" ? `planned ${plan}, ${words}` : "",
    call.change === "joins" ? "joins the service here" : "",
    call.change === "leaves" ? "leaves the service here" : "",
    call.change === "extra" ? "extra call" : "",
  ]
    .filter(Boolean)
    .join(", ");
}

const CHANGES = {
  joins: "She joins the service here.",
  leaves: "She leaves the service here.",
  extra: "An extra call, outside the service.",
};

/** Opens beside a call: planned, expected and actual, for arriving and leaving. */
export function CallDetails({
  open,
  anchor,
  onClose,
  locale,
  children,
}: {
  open: OpenCall | null;
  anchor: () => HTMLElement | null;
  onClose: () => void;
  locale: string;
  children?: ReactNode;
}): ReactElement {
  // Keeps the words while it closes.
  const [last, setLast] = useState(open);
  if (open && open !== last) setLast(open);
  return (
    <Popover open={open !== null} onOpenChange={(next) => !next && onClose()}>
      {last && (
        <PopoverContent
          anchor={anchor}
          side="bottom"
          align="start"
          width="md"
          title={`${last.row.sailing.vessel} in ${last.placed.read.call.name ?? last.placed.read.call.code}`}
          finalFocus={() => anchor() ?? true}
        >
          <Facts open={last} locale={locale} />
          {children}
        </PopoverContent>
      )}
    </Popover>
  );
}

function Facts({ open, locale }: { open: OpenCall; locale: string }): ReactElement {
  const { sailing } = open.row;
  const { read } = open.placed;
  const { call } = read;
  const { clock, short } = portClock(locale, call.timeZone);
  const off = Boolean(sailing.canceled) || read.state === "skipped";
  const why = typeof sailing.canceled === "string" ? sailing.canceled : call.reason;
  const newer = (time: CallTime) =>
    time.actual !== undefined
      ? { words: "Actual", at: momentOf(time.actual) }
      : time.expected !== undefined
        ? { words: "Expected", at: momentOf(time.expected) }
        : null;
  const lines = [
    { name: "Arrives", time: call.arrive },
    { name: "Leaves", time: call.depart },
  ];
  return (
    <div className="flex flex-col gap-2 type-body-compact-01 text-popover-text">
      <span>
        {[sailing.voyage && `Voyage ${sailing.voyage}`, call.terminal].filter(Boolean).join(", ")}
      </span>
      <table className="w-full border-collapse tabular-nums">
        <thead className="type-label-01 text-text-secondary">
          <tr>
            <td />
            <th scope="col" className="pb-1 text-start font-normal">
              Planned
            </th>
            {!off && (
              <th scope="col" className="pb-1 text-start font-normal">
                Now
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {lines.map(({ name, time }) => {
            const now = newer(time);
            return (
              <tr key={name} className="border-border-subtle-01 border-t align-top">
                <th scope="row" className="py-1.5 pe-3 text-start font-normal">
                  {name}
                </th>
                <td className={cn("py-1.5 pe-3", off && "text-text-secondary line-through")}>
                  {short(momentOf(time.planned))}
                </td>
                {!off && (
                  <td className="py-1.5">
                    {now ? (
                      <>
                        <span className="block font-medium">{short(now.at)}</span>
                        <span className="block type-helper-01 text-text-secondary">
                          {now.words}
                        </span>
                      </>
                    ) : (
                      "As planned"
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <CallChip tone={off ? "skipped" : read.tone}>
          {sailing.canceled ? "Canceled" : read.words}
        </CallChip>
        {why && <span>{why}</span>}
      </span>
      {call.change && <span>{CHANGES[call.change]}</span>}
      <span className="type-helper-01 text-text-secondary">
        Port time, {clock.zone(read.arrive)}
      </span>
    </div>
  );
}
