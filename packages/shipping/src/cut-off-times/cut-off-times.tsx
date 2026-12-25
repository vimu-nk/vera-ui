import {
  CheckCircle,
  FileText,
  Fire,
  LockSimple,
  Package,
  Scales,
  Snowflake,
  Stamp,
  Warning,
  WarningOctagon,
} from "@phosphor-icons/react";
import { EmptyState, Icon, type IconComponent, useFormat } from "@vera-ui/react";
import {
  addDays,
  cn,
  type DateValue,
  hint,
  makeClock,
  readDate,
  resolveLocale,
  toDay,
  useNow,
  useWidth,
  utcOffset,
} from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useMemo } from "react";
import { type CallTime, latest, momentOf } from "../lib/calls";
import type { Port } from "../lib/cargo";
import { lasting } from "../lib/words";

export interface CutOffKind {
  id: string;
  /** In Title Case: "Dangerous Goods". */
  label: string;
  icon?: IconComponent;
  /** What is said once it is done. @default "Done" */
  done?: string;
}

export interface CutOff {
  /** The `id` of its kind: "documents", "customs", "weights", "containers", "dangerous" or "reefers". */
  kind: string;
  /** The last moment. */
  at: DateValue;
  /** When it was before the terminal moved it. */
  was?: DateValue;
  /**
   * `true` once it is taken care of. With `false`, a cut-off that has passed says Missed instead
   * of Closed.
   */
  done?: boolean;
}

export interface CutOffSailing {
  id: string;
  /** Her name. */
  vessel: string;
  /** Her voyage, such as 330W. */
  voyage?: string;
  /** Where the containers go on board. All times are on the clock of this port. */
  port: Port & { timeZone?: string; terminal?: string };
  /** When she leaves, as planned and as expected now. */
  departs?: CallTime;
  /** The last moments for this sailing. */
  cutOffs: readonly CutOff[];
}

export interface CutOffTimesProps {
  /** Names the list, in Title Case: "Cut-Offs This Week". */
  label: string;
  /** In any order. The nearest cut-off comes first by itself. */
  sailings: readonly CutOffSailing[];
  /** The columns. Only kinds that a sailing has are shown. */
  kinds?: readonly CutOffKind[];
  /** From how many hours before a cut-off it stands out. @default 24 */
  warnHours?: number;
  /** From how many hours before it is urgent. @default 4 */
  urgentHours?: number;
  /** The moment shown as now. @default the current time */
  now?: DateValue;
  /** Makes the names of the vessels buttons. */
  onSelect?: (sailing: CutOffSailing) => void;
  /** At the end of a row, such as a button to send documents. */
  renderEnd?: (sailing: CutOffSailing) => ReactNode;
  className?: string;
}

const KINDS: readonly CutOffKind[] = [
  { id: "documents", label: "Documents", icon: FileText, done: "Sent" },
  { id: "customs", label: "Customs", icon: Stamp, done: "Cleared" },
  { id: "weights", label: "Weights", icon: Scales, done: "Sent" },
  { id: "dangerous", label: "Dangerous Goods", icon: Fire, done: "Approved" },
  { id: "reefers", label: "Reefers", icon: Snowflake, done: "Delivered" },
  { id: "containers", label: "Containers", icon: Package, done: "Delivered" },
];
const HOUR = 3_600_000;
const NAMES = 208;

type State = "done" | "missed" | "closed" | "urgent" | "soon" | "open";
interface ReadCutOff {
  cutOff: CutOff;
  kind: CutOffKind;
  at: number;
  state: State;
}
interface Row {
  sailing: CutOffSailing;
  cutOffs: readonly ReadCutOff[];
  /** The next one that is still open. */
  next: ReadCutOff | undefined;
}

/**
 * The last moments to hand in documents, weights and containers, sailing by sailing. The sailing
 * with the nearest one is on top. Times are on the clock of the port, because the terminal closes
 * on that clock, wherever people read this.
 */
export function CutOffTimes({
  label,
  sailings,
  kinds = KINDS,
  warnHours = 24,
  urgentHours = 4,
  now: given,
  onSelect,
  renderEnd,
  className,
}: CutOffTimesProps): ReactElement {
  const settings = useFormat();
  const locale = resolveLocale(settings.locale);
  const ticking = useNow();
  const now = given === undefined ? ticking : readDate(given).getTime();
  const [frame, width] = useWidth<HTMLElement>();

  const rows = useMemo(
    () =>
      sailings
        .map((sailing): Row => {
          const cutOffs = sailing.cutOffs
            .map((cutOff): ReadCutOff => {
              const at = momentOf(cutOff.at);
              const left = at - now;
              return {
                cutOff,
                kind: kinds.find((each) => each.id === cutOff.kind) ?? {
                  id: cutOff.kind,
                  label: cutOff.kind,
                },
                at,
                state: cutOff.done
                  ? "done"
                  : left <= 0
                    ? cutOff.done === false
                      ? "missed"
                      : "closed"
                    : left <= urgentHours * HOUR
                      ? "urgent"
                      : left <= warnHours * HOUR
                        ? "soon"
                        : "open",
              };
            })
            .sort((a, b) => a.at - b.at);
          return {
            sailing,
            cutOffs,
            next: cutOffs.find((each) => each.at > now && each.state !== "done"),
          };
        })
        .sort(
          (a, b) =>
            (a.next?.at ?? Number.POSITIVE_INFINITY) - (b.next?.at ?? Number.POSITIVE_INFINITY),
        ),
    [sailings, kinds, now, warnHours, urgentHours],
  );
  const shownKinds = [
    ...kinds.filter((kind) => rows.some((row) => row.cutOffs.some((each) => each.kind === kind))),
    ...new Map(
      rows
        .flatMap((row) => row.cutOffs.map((each) => each.kind))
        .filter((kind) => !kinds.includes(kind))
        .map((kind) => [kind.id, kind]),
    ).values(),
  ];
  const phone = width > 0 && width < 620;
  const first = rows[0]?.next;

  const written = (sailing: CutOffSailing) => {
    const zone = sailing.port.timeZone ?? settings.timeZone;
    const clock = makeClock(locale, zone);
    const today = toDay(now, clock.timeZone);
    const day = (at: number) => {
      const on = toDay(at, clock.timeZone);
      return on === today
        ? "Today"
        : on === addDays(today, 1)
          ? "Tomorrow"
          : on === addDays(today, -1)
            ? "Yesterday"
            : `${clock.weekday(on)} ${clock.shortDay(on)}`;
    };
    return {
      clock,
      day,
      full: (at: number) => `${day(at)}, ${clock.time(at)}`,
      zone: utcOffset(now, clock.timeZone),
    };
  };
  type Writer = ReturnType<typeof written>;

  const name = ({ sailing }: Row, write: Writer) => {
    const { port, departs } = sailing;
    const leaves = departs && latest(departs);
    const late = departs && leaves !== undefined && leaves !== momentOf(departs.planned);
    return (
      <span className="flex flex-col items-start gap-0.5">
        {onSelect ? (
          <button
            type="button"
            onClick={() => onSelect(sailing)}
            className="cursor-pointer rounded-[2px] bg-transparent p-0 text-start type-body-compact-01 font-semibold text-schedule-title underline-offset-2 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-1"
          >
            {sailing.vessel}
          </button>
        ) : (
          <span className="type-body-compact-01 font-semibold text-schedule-title">
            {sailing.vessel}
          </span>
        )}
        <span className="type-label-01 text-schedule-text">
          {[sailing.voyage, port.name ?? port.code, port.terminal].filter(Boolean).join(", ")}
        </span>
        {leaves !== undefined && (
          <span className="type-label-01 text-schedule-text">
            {departs?.actual === undefined ? "Leaves" : "Left"}{" "}
            {write.full(leaves).replace(/^(Today|Tomorrow|Yesterday)/, (day) => day.toLowerCase())}{" "}
            <span className="whitespace-nowrap">({write.zone})</span>
            {late && departs && (
              <span className="block">Planned {write.full(momentOf(departs.planned))}</span>
            )}
          </span>
        )}
      </span>
    );
  };

  return (
    <section ref={frame} aria-label={label} className={cn("min-w-0", className)}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pb-3">
        <h3 className="m-0 type-heading-compact-02 text-schedule-title">{label}</h3>
        {first && rows[0] && (
          <span className="type-helper-01 text-schedule-text tabular-nums">
            Next is {first.kind.label} for {rows[0].sailing.vessel}, in {lasting(first.at - now)}
          </span>
        )}
      </div>
      {rows.length === 0 ? (
        <EmptyState size="sm" title="No Cut-Offs" headingLevel={4}>
          No sailings are waiting for documents or containers.
        </EmptyState>
      ) : phone ? (
        <ul className="m-0 flex list-none flex-col divide-y divide-schedule-line-strong rounded-schedule border border-schedule-border bg-schedule-background p-0 tabular-nums">
          {rows.map((row) => {
            const write = written(row.sailing);
            return (
              <li key={row.sailing.id} className="flex flex-col gap-2 p-3">
                {name(row, write)}
                <ul className="m-0 list-none p-0">
                  {row.cutOffs.map((each) => (
                    <li
                      key={each.kind.id}
                      className="flex items-start justify-between gap-3 border-schedule-line border-t py-2"
                    >
                      <Kind kind={each.kind} />
                      <span className="flex w-36 flex-col">
                        <Cell read={each} now={now} write={write} warn={warnHours} />
                      </span>
                    </li>
                  ))}
                </ul>
                {renderEnd?.(row.sailing)}
              </li>
            );
          })}
        </ul>
      ) : (
        width > 0 && (
          <div className="overflow-x-auto overscroll-x-contain rounded-schedule border border-schedule-border bg-schedule-background">
            <table
              aria-label={label}
              className="w-full table-fixed border-separate border-spacing-0 tabular-nums"
              style={{ minWidth: NAMES + shownKinds.length * 128 + (renderEnd ? 148 : 0) }}
            >
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-[2] border-schedule-line-strong border-e border-b bg-schedule-background px-3 py-2 text-start align-bottom type-label-01 font-medium text-schedule-text"
                    style={{ width: NAMES }}
                  >
                    Sailing
                  </th>
                  {shownKinds.map((kind) => (
                    <th
                      key={kind.id}
                      scope="col"
                      className="border-schedule-line-strong border-b px-3 py-2 text-start align-bottom font-normal"
                    >
                      <Kind kind={kind} />
                    </th>
                  ))}
                  {renderEnd && (
                    <td className="border-schedule-line-strong border-b" style={{ width: 148 }} />
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, r) => {
                  const write = written(row.sailing);
                  const line = r > 0 && "border-schedule-line border-t";
                  return (
                    <tr key={row.sailing.id}>
                      <th
                        scope="row"
                        className={cn(
                          "sticky left-0 z-[2] border-e border-e-schedule-line-strong bg-schedule-background px-3 py-3 text-start align-top font-normal",
                          r > 0 && "border-t border-t-schedule-line",
                        )}
                      >
                        {name(row, write)}
                      </th>
                      {shownKinds.map((kind) => {
                        const each = row.cutOffs.find((cutOff) => cutOff.kind.id === kind.id);
                        return (
                          <td key={kind.id} className={cn("px-3 py-3 align-top", line)}>
                            {each ? (
                              <Cell read={each} now={now} write={write} warn={warnHours} />
                            ) : (
                              <span className="type-label-01 text-schedule-text">
                                <span aria-hidden>–</span>
                                <span className="sr-only">None</span>
                              </span>
                            )}
                          </td>
                        );
                      })}
                      {renderEnd && (
                        <td className={cn("px-3 py-3 text-end align-top", line)}>
                          {renderEnd(row.sailing)}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      )}
    </section>
  );
}

function Kind({ kind }: { kind: CutOffKind }): ReactElement {
  return (
    <span className="flex min-w-0 items-center gap-1.5 type-body-compact-01 text-schedule-title">
      {kind.icon && <Icon icon={kind.icon} size="sm" className="shrink-0 text-schedule-text" />}
      <span className="font-medium">{kind.label}</span>
    </span>
  );
}

const LOOKS: Record<State, { icon?: IconComponent; words: string; bar?: string }> = {
  done: { icon: CheckCircle, words: "text-meter-text-success" },
  missed: { icon: WarningOctagon, words: "text-meter-text-danger" },
  closed: { icon: LockSimple, words: "text-schedule-text" },
  urgent: {
    icon: WarningOctagon,
    words: "text-meter-text-danger",
    bar: "bg-(--vera-color-support-danger-icon)",
  },
  soon: {
    icon: Warning,
    words: "text-meter-text-warning",
    bar: "bg-(--vera-color-support-warning-icon)",
  },
  open: { words: "text-schedule-title" },
};

/** How long is left, then the moment itself. In the last day a bar runs out. */
function Cell({
  read,
  now,
  write,
  warn,
}: {
  read: ReadCutOff;
  now: number;
  write: {
    full: (at: number) => string;
    day: (at: number) => string;
    clock: { time: (at: number) => string };
  };
  warn: number;
}): ReactElement {
  const { cutOff, kind, at, state } = read;
  const look = LOOKS[state];
  const left = at - now;
  const words =
    state === "done"
      ? (kind.done ?? "Done")
      : state === "missed"
        ? "Missed"
        : state === "closed"
          ? "Closed"
          : lasting(left);
  const was = cutOff.was === undefined ? null : momentOf(cutOff.was);
  const past = state === "done" || state === "closed" || state === "missed";
  const own = new Intl.DateTimeFormat(resolveLocale(useFormat().locale), {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(at);
  return (
    <span className="flex flex-col items-start gap-0.5" {...hint(`${own} on Your Clock`)}>
      <span
        className={cn("flex items-center gap-1 type-body-compact-01 font-semibold", look.words)}
      >
        {look.icon && <Icon icon={look.icon} size={14} weight="fill" className="shrink-0" />}
        {words}
        {!past && <span className="sr-only"> left</span>}
      </span>
      {look.bar && (
        <span aria-hidden className="my-0.5 h-1 w-full max-w-28 rounded-full bg-meter-track">
          <span
            className={cn(
              "block h-full rounded-full transition-[width] duration-moderate-01",
              look.bar,
            )}
            style={{ width: `${Math.max(3, Math.min(100, (left / (warn * HOUR)) * 100))}%` }}
          />
        </span>
      )}
      <span className={cn("type-label-01", past ? "text-schedule-text" : "text-schedule-title")}>
        {write.full(at)}
      </span>
      {was !== null && was !== at && (
        <span className="type-label-01 text-schedule-text">
          Moved, was{" "}
          <span className="line-through">
            {write.day(was) === write.day(at) ? write.clock.time(was) : write.full(was)}
          </span>
        </span>
      )}
    </span>
  );
}
