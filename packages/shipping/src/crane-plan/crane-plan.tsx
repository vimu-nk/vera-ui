import { CaretRight, FlagCheckered, Warning } from "@phosphor-icons/react";
import { announce, EmptyState, Icon, useFormat } from "@vera-ui/react";
import {
  type Clock,
  clockWords,
  cn,
  type DateValue,
  hint,
  MINUTE,
  PlaceProblem,
  RULER,
  RulerLines,
  readDate,
  type Saving,
  ScheduleToolbar,
  scheduleWords,
  TimeRuler,
  toDay,
  useClock,
  useNow,
  usePending,
  useWidth,
  useWords,
} from "@vera-ui/react/kit";
import {
  type ReactElement,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type Spot, useHand } from "../lib/hand";
import { PlanBar, PlanGhost } from "../lib/plan-bar";
import { SaveFailure } from "../lib/save-failure";
import { spanScale } from "../lib/span-scale";
import { SpotKey, useSpot } from "../lib/spot-key";
import type { VesselStructure } from "../vessel-profile/vessel-profile";
import { cranePlanWords, quayPlanWords, shippingWords } from "../words";
import { CraneDetails } from "./crane-details";
import {
  type CraneColor,
  type CraneJob,
  type CraneRules,
  craneProblems,
  type PlannedCrane,
  spotOfJob,
  twoDigits,
} from "./cranes";

export interface CraneChange {
  job: CraneJob;
  crane: string;
  bay: number;
  start: DateValue;
  end: DateValue;
}

export interface CranePlanProps extends CraneRules {
  /** Names the plan, in Title Case: "Vera Horizon, 612W". */
  label: string;
  /** What each crane does, and when. */
  jobs: readonly CraneJob[];
  /** Where the bridge and the funnel stand, as on the Vessel Profile. */
  structures?: readonly VesselStructure[];
  /** When the vessel should leave. The plan says when the last crane is later than that. */
  leaves?: DateValue;
  /** The clock of the port. @default the app's, else the person's own */
  timeZone?: string;
  /** Minutes that moves jump by. @default 15 */
  snap?: number;
  /** Your own rules. A text forbids the place and says why, `{ warning }` only tells. */
  check?: (
    job: CraneJob,
    place: Omit<CraneChange, "job">,
  ) => string | { warning: string } | null | undefined;
  /**
   * Saves a move. When the promise fails, the job glides back and the message of the error is
   * shown. Leave it out for a plan people only read.
   */
  onChange?: (change: CraneChange) => Saving;
  /** More in the details of a job, such as a link to its Bay Plan. */
  renderDetails?: (job: CraneJob) => ReactNode;
  toolbar?: ReactNode;
  /** Scrolls inside this height. */
  maxHeight?: number | string;
  className?: string;
}

const LOOK: Record<CraneColor, { light: string; solid: string; line: string; key: string }> = {
  blue: {
    light: "border-event-blue-border bg-event-blue-background text-event-blue-text",
    solid: "border-event-blue-solid bg-event-blue-solid text-event-blue-solid-text",
    line: "stroke-event-blue-solid",
    key: "var(--color-event-blue-solid)",
  },
  orange: {
    light: "border-event-orange-border bg-event-orange-background text-event-orange-text",
    solid: "border-event-orange-solid bg-event-orange-solid text-event-orange-solid-text",
    line: "stroke-event-orange-solid",
    key: "var(--color-event-orange-solid)",
  },
  teal: {
    light: "border-event-teal-border bg-event-teal-background text-event-teal-text",
    solid: "border-event-teal-solid bg-event-teal-solid text-event-teal-solid-text",
    line: "stroke-event-teal-solid",
    key: "var(--color-event-teal-solid)",
  },
  magenta: {
    light: "border-event-magenta-border bg-event-magenta-background text-event-magenta-text",
    solid: "border-event-magenta-solid bg-event-magenta-solid text-event-magenta-solid-text",
    line: "stroke-event-magenta-solid",
    key: "var(--color-event-magenta-solid)",
  },
  green: {
    light: "border-event-green-border bg-event-green-background text-event-green-text",
    solid: "border-event-green-solid bg-event-green-solid text-event-green-solid-text",
    line: "stroke-event-green-solid",
    key: "var(--color-event-green-solid)",
  },
  purple: {
    light: "border-event-purple-border bg-event-purple-background text-event-purple-text",
    solid: "border-event-purple-solid bg-event-purple-solid text-event-purple-solid-text",
    line: "stroke-event-purple-solid",
    key: "var(--color-event-purple-solid)",
  },
};
const ORDER = Object.keys(LOOK) as CraneColor[];
const ROW = 30;
const BAR = 24;
const PAD = (ROW - BAR) / 2;
/** Room for the bow above the first bay and the stern under the last one. */
const BOW = 26;
const STERN = 10;

/**
 * Which crane works on which bay, and when. The bays stand down the side as they do on the
 * vessel, and a line follows every crane from bay to bay: cranes share one rail, so lines that
 * cross are cranes that would. The crane that finishes last decides when the vessel can leave.
 * On a phone it becomes a list for each crane.
 */
export function CranePlan({
  label,
  cranes,
  bays,
  jobs,
  structures = [],
  leaves,
  firstCraneAt = "bow",
  apart = 1,
  timeZone,
  snap = 15,
  check,
  onChange,
  renderDetails,
  toolbar,
  maxHeight,
  className,
}: CranePlanProps): ReactElement {
  const words = useWords("cranePlan", cranePlanWords);
  const common = useWords("shipping", shippingWords);
  const plans = useWords("quayPlans", quayPlanWords);
  const schedule = useWords("schedule", scheduleWords);
  const times = useWords("clock", clockWords);
  const settings = useFormat();
  const clock = useClock(timeZone);
  const zone = clock.timeZone;
  const now = useNow();
  const [frame, width] = useWidth<HTMLElement>();
  const phone = width > 0 && width < 560;
  const [open, setOpen] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const helpId = useId();
  const lit = useSpot();
  const pending = usePending(jobs);
  const shown = pending.shown;

  const names = 118;
  const room = Math.max(0, width - names - 2);
  const due = leaves === undefined ? null : readDate(leaves).getTime();
  // The ruler covers the whole stay, and does not change while people drag inside it.
  const [first, last] = useMemo(() => {
    const starts = jobs.flatMap((job) => [
      readDate(job.start).getTime(),
      ...(job.planned ? [readDate(job.planned.start).getTime()] : []),
    ]);
    const ends = jobs.map((job) => readDate(job.end).getTime());
    const base = due ?? now;
    return [
      Math.min(...starts, starts.length ? Number.POSITIVE_INFINITY : base) - 30 * MINUTE,
      Math.max(...ends, due ?? 0, starts.length ? 0 : base) + 120 * MINUTE,
    ];
  }, [jobs, due, now]);
  const scale = useMemo(
    () => spanScale(first, last, Math.max(1, room), 44, zone),
    [first, last, room, zone],
  );

  useLayoutEffect(() => {
    const el = box.current;
    if (!el || scale.width <= room + 1) return;
    const at = Date.now();
    el.scrollLeft = scale.shows(at, at + 1) ? Math.max(0, scale.x(at) - room / 3) : 0;
  }, [scale, room]);

  const lookOf = (crane: string) => {
    const index = cranes.findIndex((each) => each.id === crane);
    return LOOK[cranes[index]?.color ?? (ORDER[Math.max(0, index) % ORDER.length] as CraneColor)];
  };
  const count = (moves: number | undefined) => moves && plans.moves(moves, String(moves));
  const nameOf = (crane: string) => cranes.find((each) => each.id === crane)?.name ?? crane;
  const place = (job: CraneJob, spot: Spot) => ({
    crane: job.crane,
    bay: bays[spot.row] ?? job.bay,
    start: new Date(spot.from),
    end: new Date(spot.to),
  });
  const judge = (job: CraneJob, spot: Spot) => {
    const found = craneProblems(job, spot, shown, { cranes, bays, firstCraneAt, apart }, settings);
    const said = check?.(job, place(job, spot));
    if (said) found.unshift(typeof said === "string" ? said : said.warning);
    return { words: found, blocked: typeof said === "string" };
  };
  const wrong = useMemo(() => {
    const all = new Map<string, string[]>();
    for (const job of shown) {
      if (readDate(job.end).getTime() < now) continue;
      const found = craneProblems(
        job,
        spotOfJob(job, bays),
        shown,
        {
          cranes,
          bays,
          firstCraneAt,
          apart,
        },
        settings,
      );
      if (found.length > 0) all.set(job.id, found);
    }
    return all;
  }, [shown, bays, cranes, firstCraneAt, apart, now, settings]);
  const say = (job: CraneJob, spot: Spot) =>
    `${words.craneOnBay(nameOf(job.crane), twoDigits(bays[spot.row] ?? job.bay))}, ${clock.when({ start: new Date(spot.from), end: new Date(spot.to) })}`;
  const commit = (job: CraneJob, spot: Spot) => {
    const to = place(job, spot);
    // The form hands over a job that may have another crane already, the plan has the old one.
    const old = shown.find((each) => each.id === job.id) ?? job;
    pending.run(
      [{ id: job.id, to }],
      () => onChange?.({ job: old, ...to }),
      `${nameOf(old.crane)}, ${common.bay(twoDigits(old.bay))}`,
    );
    announce(words.isNow(say(job, spot)));
  };
  const canMove = (job: CraneJob) =>
    Boolean(onChange) &&
    !job.locked &&
    !(job.state === "actual" && readDate(job.end).getTime() <= now);

  const items = useMemo(
    () =>
      shown
        .map((item) => ({ item, spot: spotOfJob(item, bays) }))
        .sort((a, b) => a.spot.from - b.spot.from || a.spot.row - b.spot.row),
    [shown, bays],
  );
  const clamp = (row: number) => Math.max(0, Math.min(bays.length - 1, row));
  const { held, on, still, tabStop } = useHand<CraneJob>({
    box,
    body,
    scale,
    step: snap,
    items,
    rowAt: (y) => (y - BOW) / ROW,
    yOf: (row) => BOW + row * ROW,
    settle: (_job, row) => clamp(Math.round(row)),
    nextRow: (_job, row, by) => clamp(row + by),
    title: (job) => words.craneOnBay(nameOf(job.crane), twoDigits(job.bay)),
    freedom: (job) => {
      const free = canMove(job);
      const here = job.state === "actual";
      return { start: free && !here, end: free, row: free && !here };
    },
    judge,
    commit,
    say,
    open: setOpen,
    covered: { left: names, top: RULER, bottom: 0 },
  });

  // How far each crane gets, with what is in the hand already where it would go.
  const live = items.map((each) =>
    held && held.item.id === each.item.id ? { item: each.item, spot: held.spot } : each,
  );
  const ends = new Map<string, number>();
  const moves = new Map<string, number>();
  for (const { item, spot } of live) {
    ends.set(item.crane, Math.max(ends.get(item.crane) ?? 0, spot.to));
    moves.set(item.crane, (moves.get(item.crane) ?? 0) + (item.moves ?? 0));
  }
  const finish = Math.max(0, ...ends.values());
  const longest = [...ends].find(([, end]) => end === finish)?.[0];
  const over = due !== null && finish > due ? Math.round((finish - due) / MINUTE) : 0;
  const perBay = bays.map((_, row) =>
    live
      .filter((each) => each.spot.row === row)
      .reduce((sum, each) => sum + (each.item.moves ?? 0), 0),
  );

  const nowX = now >= scale.from && now < scale.to ? scale.x(now) : null;
  const opened = open ? (shown.find((each) => each.id === open) ?? null) : null;
  const height = BOW + bays.length * ROW + STERN;
  const from = toDay(first, zone);
  const to = toDay(last, zone);
  const heldBox = held && {
    x: scale.x(held.spot.from),
    y: BOW + held.spot.row * ROW + PAD,
    width: Math.max(6, scale.x(held.spot.to) - scale.x(held.spot.from) - 1),
    height: BAR,
  };
  const faded = (crane: string) => lit.spot !== null && lit.spot !== crane;

  return (
    <section aria-label={label} className={cn("min-w-0", className)} ref={frame}>
      <ScheduleToolbar
        title={from === to ? clock.longDay(from) : clock.range(from, to)}
        atToday
        clock={clock}
        zoneAt={scale.from}
      >
        {toolbar}
      </ScheduleToolbar>
      <SaveFailure failure={pending.failure} onDismiss={pending.forget} />
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        <SpotKey
          label={words.cranes}
          state={lit}
          items={cranes
            .filter((each) => ends.has(each.id))
            .map((each) => ({
              key: each.id,
              name: each.name,
              color: lookOf(each.id).key,
              value: (
                <span className="font-normal text-plot-note">
                  {[count(moves.get(each.id)), words.until(clock.time(ends.get(each.id) ?? 0))]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              ),
            }))}
        />
        {longest && (
          <span className="ms-auto flex items-center gap-1.5 type-label-01 text-schedule-title">
            {over > 0 ? (
              <PlaceProblem words={[words.finishesLate(nameOf(longest), clock.length(over))]} />
            ) : (
              <>
                <Icon icon={FlagCheckered} size="sm" />
                {words.finishesLast(nameOf(longest), clock.time(finish))}
              </>
            )}
          </span>
        )}
      </div>
      {jobs.length === 0 ? (
        <EmptyState size="sm" title={words.noWork} headingLevel={4}>
          {words.noWorkText}
        </EmptyState>
      ) : phone ? (
        <CraneList
          cranes={cranes}
          items={items}
          look={(crane) => lookOf(crane)}
          problems={wrong}
          clock={clock}
          onOpen={setOpen}
          body={body}
        />
      ) : (
        width > 0 && (
          <div
            ref={box}
            className="relative isolate overflow-auto overscroll-x-contain rounded-schedule border border-schedule-border bg-schedule-background"
            style={{ maxHeight }}
          >
            <div className="sticky top-0 z-30 flex" style={{ width: names + scale.width }}>
              <div
                className="sticky left-0 z-10 flex shrink-0 items-end justify-between border-schedule-line-strong border-e border-b bg-schedule-background px-3 pb-1.5 type-label-01 font-medium text-schedule-text"
                style={{ width: names }}
              >
                <span>{words.bay}</span>
                <span>{words.moves}</span>
              </div>
              <div className="border-schedule-line-strong border-b bg-schedule-background">
                <TimeRuler
                  scale={scale}
                  clock={clock}
                  today={toDay(now, zone)}
                  now={now}
                  flag={
                    held && {
                      x: Math.max(48, scale.x(held.how === "end" ? held.spot.to : held.spot.from)),
                      words: clock.times(held.spot.from, held.spot.to),
                    }
                  }
                  inset={names}
                />
              </div>
            </div>
            <div className="relative" style={{ height, width: names + scale.width }}>
              <div
                ref={body}
                className="absolute inset-y-0"
                style={{ left: names, width: scale.width }}
              >
                {bays.map((bay, i) => (
                  <span
                    key={bay}
                    aria-hidden
                    className={cn(
                      "absolute inset-x-0 border-schedule-line border-b",
                      i === 0 && "border-t",
                      held?.spot.row === i && "bg-schedule-slot",
                    )}
                    style={{
                      top: BOW + i * ROW - (i === 0 ? 1 : 0),
                      height: ROW + (i === 0 ? 1 : 0),
                    }}
                  />
                ))}
                <RulerLines scale={scale} />
                {due !== null && scale.shows(due, due + 1) && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 z-[4] border-schedule-title border-s border-dashed"
                    style={{ left: scale.x(due) }}
                  >
                    <span
                      className={cn(
                        "absolute top-1 whitespace-nowrap rounded-[3px] bg-schedule-background px-1 type-label-01 text-schedule-title tabular-nums",
                        // Before the line when there is no room after it.
                        scale.width - scale.x(due) < 150 ? "end-1" : "start-1",
                      )}
                    >
                      {words.shouldLeave(clock.time(due))}
                    </span>
                  </span>
                )}
                {nowX !== null && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 w-px bg-schedule-now"
                    style={{ left: nowX }}
                  />
                )}
                <svg
                  aria-hidden="true"
                  width={scale.width}
                  height={height}
                  className="pointer-events-none absolute inset-0"
                >
                  {cranes.map((crane) => {
                    const way = live
                      .filter((each) => each.item.crane === crane.id)
                      .sort((a, b) => a.spot.from - b.spot.from);
                    if (way.length === 0) return null;
                    const y = (row: number) => BOW + row * ROW + ROW / 2;
                    return (
                      <path
                        key={crane.id}
                        d={way
                          .map(
                            ({ spot }, i) =>
                              // The last one ends under its block, not after it.
                              `${i ? "L" : "M"}${scale.x(spot.from)} ${y(spot.row)}L${scale.x(spot.to) - (i === way.length - 1 ? 3 : 0)} ${y(spot.row)}`,
                          )
                          .join("")}
                        fill="none"
                        strokeWidth={lit.spot === crane.id ? 3 : 2}
                        strokeLinejoin="round"
                        className={cn(
                          lookOf(crane.id).line,
                          "transition-opacity duration-fast-02",
                          faded(crane.id) && "opacity-15",
                        )}
                      />
                    );
                  })}
                </svg>
                <ul aria-label={label} className="m-0 list-none p-0">
                  {items.map(({ item, spot }) => {
                    const x = scale.x(spot.from);
                    const wide = Math.max(6, scale.x(spot.to) - x - 1);
                    const problems = wrong.get(item.id) ?? [];
                    const free = canMove(item);
                    const look = lookOf(item.crane);
                    const plan = item.planned && {
                      from: readDate(item.planned.start).getTime(),
                      to: readDate(item.planned.end).getTime(),
                    };
                    const away = plan && (plan.from !== spot.from || plan.to !== spot.to);
                    return (
                      <PlanBar<CraneJob>
                        key={item.id}
                        item={item}
                        x={x}
                        y={BOW + spot.row * ROW + PAD}
                        width={wide}
                        height={BAR}
                        words={[
                          say(item, spot),
                          item.work,
                          count(item.moves),
                          item.state === "actual" ? times.started : "",
                          item.locked ? times.locked : "",
                          ...problems,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                        tip={[
                          `${nameOf(item.crane)}, ${common.bay(twoDigits(item.bay))}`,
                          [item.work, count(item.moves)].filter(Boolean).join(", "),
                          clock.when(item),
                          ...problems,
                        ]
                          .filter(Boolean)
                          .join("\n")}
                        look={cn(
                          "rounded-event border",
                          item.state === "actual" ? look.solid : look.light,
                          faded(item.crane) && "opacity-25",
                        )}
                        trace={held?.item.id === item.id}
                        selected={open === item.id}
                        problem={problems.length > 0}
                        tabStop={tabStop === item.id}
                        grips={{ start: free && item.state !== "actual", end: free }}
                        movable={free}
                        helpId={helpId}
                        still={still}
                        on={on}
                        behind={
                          away && scale.shows(plan.from, plan.to) ? (
                            <span
                              aria-hidden
                              className="pointer-events-none absolute -inset-y-0.5 -z-10 rounded-event border border-event-trace"
                              style={{
                                left: scale.x(plan.from) - x,
                                width: Math.max(6, scale.x(plan.to) - scale.x(plan.from)),
                              }}
                            />
                          ) : undefined
                        }
                      >
                        <JobWords
                          job={item}
                          name={nameOf(item.crane)}
                          width={wide}
                          inset={names}
                          problem={problems.length > 0}
                        />
                      </PlanBar>
                    );
                  })}
                </ul>
                {held && heldBox && (
                  <PlanGhost
                    {...heldBox}
                    edge={scale.width}
                    look={cn(
                      "rounded-event border",
                      lookOf(held.item.crane)[held.item.state === "actual" ? "solid" : "light"],
                    )}
                    verdict={held.verdict}
                    above={held.spot.row > bays.length - 4}
                  >
                    <JobWords
                      job={held.item}
                      name={nameOf(held.item.crane)}
                      width={heldBox.width}
                    />
                  </PlanGhost>
                )}
              </div>
              <Deck
                bays={bays}
                moves={perBay}
                structures={structures}
                width={names}
                height={height}
                row={held?.spot.row}
              />
            </div>
          </div>
        )
      )}
      <p id={helpId} hidden>
        {onChange ? schedule.help : schedule.helpReadOnly}
      </p>
      <CraneDetails
        job={opened}
        anchor={() =>
          body.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(open ?? "")}"]`) ??
          null
        }
        onClose={() => setOpen(null)}
        clock={clock}
        cranes={cranes}
        bays={bays}
        problems={wrong.get(open ?? "") ?? []}
        judge={judge}
        onMove={opened && canMove(opened) ? commit : undefined}
      >
        {opened && renderDetails?.(opened)}
      </CraneDetails>
    </section>
  );
}

function JobWords({
  job,
  name,
  width,
  inset,
  problem,
}: {
  job: CraneJob;
  name: string;
  width: number;
  inset?: number;
  problem?: boolean;
}): ReactElement | null {
  const words = useWords("cranePlan", cranePlanWords);
  const common = useWords("shipping", shippingWords);
  const plans = useWords("quayPlans", quayPlanWords);
  if (width < 20) return null;
  const started = job.done && job.moves !== undefined && job.done < job.moves ? job.done : 0;
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-full max-w-full items-center gap-1 px-1.5 type-label-01",
        inset !== undefined && "sticky w-fit",
      )}
      style={inset === undefined ? undefined : { left: inset + 2 }}
    >
      {problem && <Icon icon={Warning} size="sm" weight="fill" className="shrink-0" />}
      {width > 44 && <span className="truncate font-semibold">{name}</span>}
      {width > 118 && job.moves !== undefined && (
        <span className="truncate tabular-nums">
          {started
            ? (width > 160 ? words.movesOf : common.of)(String(started), String(job.moves))
            : width > 160
              ? plans.moves(job.moves, String(job.moves))
              : job.moves}
        </span>
      )}
    </span>
  );
}

/** The deck from above, bow first, with the number of every bay and what is to move there. */
function Deck({
  bays,
  moves,
  structures,
  width,
  height,
  row,
}: {
  bays: readonly number[];
  moves: readonly number[];
  structures: readonly VesselStructure[];
  width: number;
  height: number;
  /** The bay under what is in the hand. */
  row?: number;
}): ReactElement {
  const common = useWords("shipping", shippingWords);
  const beam = 48;
  const left = 10;
  const foot = BOW + bays.length * ROW + 5;
  const middle = left + beam / 2;
  return (
    <div
      className="pointer-events-none sticky left-0 z-20 h-full border-schedule-line-strong border-e bg-schedule-background"
      style={{ width }}
    >
      <svg aria-hidden="true" width={width} height={height} className="absolute inset-0">
        <path
          d={`M${middle} 4Q${left + beam} ${BOW * 0.7} ${left + beam} ${BOW + 14}V${foot - 5}Q${left + beam} ${foot} ${left + beam - 5} ${foot}H${left + 5}Q${left} ${foot} ${left} ${foot - 5}V${BOW + 14}Q${left} ${BOW * 0.7} ${middle} 4Z`}
          className="fill-shipping-hull stroke-shipping-hull-line"
        />
        {bays.map((bay, i) => (
          <rect
            key={bay}
            x={left + (i === 0 ? 8 : 5)}
            y={BOW + i * ROW + 4}
            width={beam - (i === 0 ? 16 : 10)}
            height={ROW - 8}
            rx={2}
            className={
              row === i
                ? "fill-event-blue-background stroke-event-blue-border"
                : "fill-shipping-slot stroke-shipping-slot-line"
            }
          />
        ))}
        {structures.map(({ after, kind }) => {
          const index = bays.findIndex((bay) => bay > after);
          const y = BOW + (index < 0 ? bays.length : index) * ROW;
          return (
            <rect
              key={after}
              x={left - (kind === "bridge" ? 3 : -8)}
              y={y - 3}
              width={kind === "bridge" ? beam + 6 : beam - 16}
              height={6}
              rx={1.5}
              className="fill-shipping-hull-line"
            />
          );
        })}
      </svg>
      <ul className="m-0 list-none p-0">
        {bays.map((bay, i) => (
          <li
            key={bay}
            className="absolute flex items-center type-label-01 tabular-nums"
            style={{ top: BOW + i * ROW, height: ROW, left, right: 12 }}
          >
            <span
              className="shrink-0 text-center font-semibold text-schedule-title"
              style={{ width: beam }}
              {...hint(common.bay(twoDigits(bay)))}
            >
              {twoDigits(bay)}
            </span>
            <span className="ms-auto text-schedule-text">{moves[i] || ""}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The plan on a phone: what each crane does, in order. */
function CraneList({
  cranes,
  items,
  look,
  problems,
  clock,
  onOpen,
  body,
}: {
  cranes: readonly PlannedCrane[];
  items: readonly { item: CraneJob; spot: Spot }[];
  look: (crane: string) => { light: string; solid: string };
  problems: ReadonlyMap<string, readonly string[]>;
  clock: Clock;
  onOpen: (id: string) => void;
  body: RefObject<HTMLDivElement | null>;
}): ReactElement {
  const common = useWords("shipping", shippingWords);
  const plans = useWords("quayPlans", quayPlanWords);
  return (
    <div ref={body} className="flex flex-col gap-4">
      {cranes.map((crane) => {
        const mine = items.filter((each) => each.item.crane === crane.id);
        if (mine.length === 0) return null;
        return (
          <section key={crane.id} aria-label={crane.name}>
            <h4 className="m-0 mb-1.5 type-heading-compact-01 text-schedule-title">{crane.name}</h4>
            <ul className="m-0 flex list-none flex-col divide-y divide-schedule-line overflow-hidden rounded-schedule border border-schedule-border bg-schedule-background p-0">
              {mine.map(({ item, spot }) => (
                <li key={item.id}>
                  <button
                    type="button"
                    data-item={item.id}
                    aria-haspopup="dialog"
                    onClick={() => onOpen(item.id)}
                    className="flex w-full cursor-pointer items-center gap-3 bg-transparent px-3 py-2.5 text-start outline-none hover:bg-schedule-background-hover focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2"
                  >
                    <span className="w-16 shrink-0 whitespace-nowrap type-label-01 text-schedule-text tabular-nums">
                      <span className="block font-medium text-schedule-title">
                        {clock.time(spot.from)}
                      </span>
                      {clock.time(spot.to)}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        "size-3 shrink-0 rounded-event border",
                        look(item.crane)[item.state === "actual" ? "solid" : "light"],
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block type-body-compact-01 font-medium text-schedule-title">
                        {common.bay(twoDigits(item.bay))}
                      </span>
                      <span className="block truncate type-helper-01 text-schedule-text tabular-nums">
                        {[item.work, item.moves && plans.moves(item.moves, String(item.moves))]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                      {problems.get(item.id)?.map((each) => (
                        <span
                          key={each}
                          className="flex items-center gap-1 type-helper-01 text-schedule-clash-text"
                        >
                          <Icon icon={Warning} size="sm" weight="fill" />
                          {each}
                        </span>
                      ))}
                    </span>
                    <Icon icon={CaretRight} size="sm" className="text-schedule-text" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
