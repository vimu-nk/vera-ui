import { Popover, PopoverContent } from "@vera-ui/react";
import { cn, makeClock, toDay, useWords } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useState } from "react";
import { type CallTime, momentOf } from "../lib/calls";
import { CallChip } from "../lib/track";
import { shippingWords, vesselScheduleWords } from "../words";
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
export function sayCall(
  { sailing }: ReadSailing,
  { read }: PlacedCall,
  clock: PortClock,
  words: typeof vesselScheduleWords,
) {
  const { call, state } = read;
  const plan = clock.short(momentOf(call.arrive.planned));
  const off = Boolean(sailing.canceled);
  return [
    words.vesselIn(sailing.vessel, call.name ?? call.code),
    off
      ? words.saidCanceled(plan)
      : state === "skipped"
        ? words.saidSkipped(plan)
        : (call.arrive.actual !== undefined ? words.saidArrived : words.saidExpected)(
            clock.short(read.arrive),
          ),
    !off && state !== "skipped" && !read.onTime ? words.saidPlanned(plan, read.words) : "",
    call.change === "joins" ? words.saidJoins : "",
    call.change === "leaves" ? words.saidLeaves : "",
    call.change === "extra" ? words.saidExtra : "",
  ]
    .filter(Boolean)
    .join(", ");
}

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
  const words = useWords("vesselSchedule", vesselScheduleWords);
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
          title={words.vesselIn(
            last.row.sailing.vessel,
            last.placed.read.call.name ?? last.placed.read.call.code,
          )}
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
  const words = useWords("vesselSchedule", vesselScheduleWords);
  const common = useWords("shipping", shippingWords);
  const { sailing } = open.row;
  const { read } = open.placed;
  const { call } = read;
  const { clock, short } = portClock(locale, call.timeZone);
  const off = Boolean(sailing.canceled) || read.state === "skipped";
  const why = typeof sailing.canceled === "string" ? sailing.canceled : call.reason;
  const newer = (time: CallTime) =>
    time.actual !== undefined
      ? { words: words.actual, at: momentOf(time.actual) }
      : time.expected !== undefined
        ? { words: common.expected, at: momentOf(time.expected) }
        : null;
  const lines = [
    { name: common.arrives, time: call.arrive },
    { name: common.leaves, time: call.depart },
  ];
  return (
    <div className="flex flex-col gap-2 type-body-compact-01 text-popover-text">
      <span>
        {[sailing.voyage && common.voyage(sailing.voyage), call.terminal]
          .filter(Boolean)
          .join(", ")}
      </span>
      <table className="w-full border-collapse tabular-nums">
        <thead className="type-label-01 text-text-secondary">
          <tr>
            <td />
            <th scope="col" className="pb-1 text-start font-normal">
              {common.planned}
            </th>
            {!off && (
              <th scope="col" className="pb-1 text-start font-normal">
                {common.now}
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
                      words.asPlanned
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
          {sailing.canceled ? common.canceled : read.words}
        </CallChip>
        {why && <span>{why}</span>}
      </span>
      {call.change && <span>{words[call.change]}</span>}
      <span className="type-helper-01 text-text-secondary">
        {words.portTime(clock.zone(read.arrive))}
      </span>
    </div>
  );
}
