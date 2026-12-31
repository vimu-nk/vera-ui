import { Plus, SignIn, SignOut } from "@phosphor-icons/react";
import { Icon, type IconComponent } from "@vera-ui/react";
import { cn, useWords, utcOffset } from "@vera-ui/react/kit";
import { type KeyboardEvent, type ReactElement, type ReactNode, useState } from "react";
import { momentOf } from "../lib/calls";
import { CallChip, CallNode, VesselMark } from "../lib/track";
import { shippingWords, vesselScheduleWords } from "../words";
import { type PortClock, sayCall } from "./call-details";
import type { PlacedCall, ReadSailing, ServiceStop } from "./sailings";

export const callKey = (row: ReadSailing, placed: PlacedCall) =>
  `${row.sailing.id}/${placed.index}`;

export interface ScheduleViewProps {
  label: string;
  stops: readonly ServiceStop[];
  rows: readonly ReadSailing[];
  now: number;
  clockOf: (timeZone?: string) => PortClock;
  opened: string | null;
  onOpen: (row: ReadSailing, placed: PlacedCall) => void;
  name: (row: ReadSailing) => ReactNode;
}

const NAMES = 168;
const LEAST = 136;
/** The middle of a node, from the left of its column. */
const NODE = 24;

/** Ports across, vessels down. Each row is a line with the vessel on it, in every port's own time. */
export function ScheduleTable({
  label,
  stops,
  rows,
  now,
  clockOf,
  opened,
  onOpen,
  name,
}: ScheduleViewProps): ReactElement {
  const words = useWords("vesselSchedule", vesselScheduleWords);
  // One stop for Tab, and arrows inside: a service has dozens of calls.
  const [focus, setFocus] = useState<string | null>(null);
  const keys = rows.flatMap((row) => [
    ...[...row.byStop.values()].map((each) => callKey(row, each)),
    ...[...row.extras.values()].flat().map((each) => callKey(row, each)),
  ]);
  const tabStop = focus && keys.includes(focus) ? focus : keys[0];
  const walk = (event: KeyboardEvent<HTMLElement>) => {
    const from = (event.target as HTMLElement).closest<HTMLElement>("[data-call]");
    const row = from?.closest("tr");
    if (!from || !row) return;
    const inRow = [...row.querySelectorAll<HTMLElement>("[data-call]")];
    const at = inRow.indexOf(from);
    const column = Number(from.dataset.column);
    const beside = (next: Element | null) =>
      next &&
      [...next.querySelectorAll<HTMLElement>("[data-call]")].sort(
        (a, b) =>
          Math.abs(Number(a.dataset.column) - column) - Math.abs(Number(b.dataset.column) - column),
      )[0];
    const to = {
      ArrowRight: () => inRow[at + 1],
      ArrowLeft: () => inRow[at - 1],
      ArrowDown: () => beside(row.nextElementSibling),
      ArrowUp: () => beside(row.previousElementSibling),
      Home: () => inRow[0],
      End: () => inRow.at(-1),
    }[event.key];
    if (!to) return;
    event.preventDefault();
    to()?.focus();
  };

  return (
    <div className="isolate overflow-x-auto overscroll-x-contain rounded-schedule border border-schedule-border bg-schedule-background">
      <table
        aria-label={label}
        className="w-full table-fixed border-separate border-spacing-0 tabular-nums"
        style={{ minWidth: NAMES + stops.length * LEAST }}
      >
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-[4] border-schedule-line-strong border-e border-b bg-schedule-background px-3 py-2 text-start align-bottom type-label-01 font-medium text-schedule-text"
              style={{ width: NAMES }}
            >
              {words.vessel}
            </th>
            {stops.map((stop, i) => (
              <th
                key={stop.id ?? `${stop.code}-${i}`}
                scope="col"
                className="border-schedule-line-strong border-b px-3 py-2 text-start align-bottom"
              >
                <span className="block truncate type-body-compact-01 font-semibold text-schedule-title">
                  {stop.name ?? stop.code}
                </span>
                <span className="block type-label-01 font-normal text-schedule-text">
                  {stop.timeZone ? utcOffset(now, stop.timeZone) : stop.code}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody onKeyDown={walk}>
          {rows.map((row, r) => (
            <tr key={row.sailing.id}>
              <th
                scope="row"
                className={cn(
                  "sticky left-0 z-[4] border-schedule-line-strong border-e bg-schedule-background px-3 py-3 text-start align-top font-normal",
                  r > 0 && "border-t border-t-schedule-line",
                )}
              >
                {name(row)}
              </th>
              {stops.map((stop, column) => {
                const placed = row.byStop.get(column);
                const more = row.extras.get(column) ?? [];
                const button = (each: PlacedCall, children: ReactNode, className: string) => {
                  const key = callKey(row, each);
                  return (
                    <button
                      key={key}
                      type="button"
                      data-call={key}
                      data-column={column}
                      tabIndex={key === tabStop ? 0 : -1}
                      aria-haspopup="dialog"
                      onFocus={() => setFocus(key)}
                      onClick={() => onOpen(row, each)}
                      className={cn(
                        "block w-full cursor-pointer bg-transparent px-3 text-start outline-none transition-colors duration-fast-02 hover:bg-schedule-background-hover focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2",
                        opened === key && "bg-schedule-background-hover",
                        className,
                      )}
                    >
                      <span className="sr-only">
                        {sayCall(row, each, clockOf(each.read.call.timeZone), words)}
                      </span>
                      <span aria-hidden>{children}</span>
                    </button>
                  );
                };
                return (
                  <td
                    key={stop.id ?? `${stop.code}-${column}`}
                    className={cn(
                      "relative p-0 align-top",
                      r > 0 && "border-schedule-line border-t",
                    )}
                  >
                    <Way row={row} column={column} />
                    {placed &&
                      button(
                        placed,
                        <CallCell
                          row={row}
                          placed={placed}
                          clock={clockOf(placed.read.call.timeZone)}
                        />,
                        "pt-3 pb-2.5",
                      )}
                    {more.map((each) =>
                      button(
                        each,
                        <span className="flex gap-1.5 type-label-01 text-schedule-text">
                          <Icon icon={Plus} size={14} weight="bold" className="h-lh shrink-0" />
                          <span>
                            <span className="block font-semibold">
                              {words.extraCallAt(each.read.call.name ?? each.read.call.code)}
                            </span>
                            {clockOf(each.read.call.timeZone).short(each.read.arrive)}
                          </span>
                        </span>,
                        "py-1.5",
                      ),
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The part of her line that starts in this column: solid once sailed, with her on it at sea. */
function Way({ row, column }: { row: ReadSailing; column: number }): ReactElement | null {
  const columns = [...row.byStop.keys()].sort((a, b) => a - b);
  const next = columns[columns.indexOf(column) + 1];
  if (!row.byStop.has(column) || next === undefined) return null;
  const long = next - column;
  const share = Math.max(0, Math.min(1, (row.made - column) / long));
  const off = Boolean(row.sailing.canceled);
  const here = row.atSea && row.made > column && row.made < next;
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute z-1 h-0.5",
        off ? "border-plot-axis border-t border-dashed" : "bg-meter-track",
      )}
      style={{ top: 23, left: NODE, width: `${long * 100}%` }}
    >
      {!off && share > 0 && (
        <span
          className="absolute inset-y-0 left-0 bg-chart-categorical-01"
          style={{ width: `${share * 100}%` }}
        />
      )}
      {here && (
        <VesselMark
          className="stroke-schedule-background"
          // She stays clear of the ports before and after her.
          style={{ left: `clamp(30px, ${share * 100}%, calc(100% - 30px))` }}
        />
      )}
    </span>
  );
}

function Tag({ icon, children }: { icon: IconComponent; children: string }): ReactElement {
  return (
    <span className="flex items-center gap-1 type-label-01 font-semibold text-schedule-text">
      <Icon icon={icon} size={14} className="shrink-0" />
      {children}
    </span>
  );
}

/** What is said about one call, under its place on the line. */
export function CallWords({
  row,
  placed,
  clock,
}: {
  row: ReadSailing;
  placed: PlacedCall;
  clock: PortClock;
}): ReactElement {
  const words = useWords("vesselSchedule", vesselScheduleWords);
  const common = useWords("shipping", shippingWords);
  const { read } = placed;
  const { call } = read;
  const off = Boolean(row.sailing.canceled);
  const gone = off || read.state === "skipped";
  const plan = clock.short(momentOf(call.arrive.planned));
  const moved = !gone && !read.onTime;
  return (
    <>
      <span
        className={cn(
          "block whitespace-nowrap type-label-01",
          gone
            ? "text-schedule-text line-through"
            : cn("text-schedule-title", read.state !== "done" && "font-medium"),
        )}
      >
        {gone ? plan : clock.short(read.arrive)}
      </span>
      {moved && (
        <span className="block whitespace-nowrap type-label-01 text-schedule-text">
          {common.plan(plan)}
        </span>
      )}
      {!off && (gone || moved) && (
        <CallChip tone={gone ? "skipped" : read.tone}>{read.words}</CallChip>
      )}
      {call.change === "joins" && <Tag icon={SignIn}>{words.joinsHere}</Tag>}
      {call.change === "leaves" && <Tag icon={SignOut}>{words.leavesHere}</Tag>}
    </>
  );
}

function CallCell(props: { row: ReadSailing; placed: PlacedCall; clock: PortClock }): ReactElement {
  const { read } = props.placed;
  const off = Boolean(props.row.sailing.canceled);
  return (
    <>
      <span className="relative z-2 mb-1.5 flex h-6 w-6 items-center justify-center">
        <CallNode
          state={off ? "skipped" : read.state}
          className={cn(
            "size-5",
            read.state === "here" && "size-7",
            (off || read.state !== "done") && "bg-schedule-background",
          )}
        />
      </span>
      <CallWords {...props} />
    </>
  );
}
