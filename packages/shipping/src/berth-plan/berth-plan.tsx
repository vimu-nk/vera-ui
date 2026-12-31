import { CaretRight, Warning } from "@phosphor-icons/react";
import {
  announce,
  CapacityRow,
  type CapacitySpan,
  EmptyState,
  Icon,
  useFormat,
} from "@vera-ui/react";
import {
  addDays,
  type Clock,
  clockWords,
  cn,
  dayTicks,
  MINUTE,
  makeScale,
  RULER,
  RulerLines,
  readDate,
  type Saving,
  ScheduleToolbar,
  scheduleWords,
  TimeRuler,
  type TimeScale,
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
import { Hull } from "../lib/hull";
import { PlanBar, PlanGhost } from "../lib/plan-bar";
import { SaveFailure } from "../lib/save-failure";
import { berthPlanWords, quayPlanWords, shippingWords } from "../words";
import { BerthDetails, writePlace } from "./berth-details";
import {
  type BerthPlace,
  type BerthRules,
  type BerthVessel,
  berthProblems,
  overlapsAny,
  spotOf,
  tideWindows,
} from "./berths";
import { TIDE, TideStrip } from "./tide-strip";

export type BerthPlanView = "1" | "3" | "7";

export interface BerthChange extends BerthPlace {
  vessel: BerthVessel;
}

export interface BerthPlanProps extends BerthRules {
  /** Names the plan, in Title Case: "South Terminal". */
  label: string;
  /** Vessels without a `position` wait for a berth. They can be dragged in from an Unplanned List. */
  vessels: readonly BerthVessel[];
  /** The clock of the port. @default the app's, else the person's own */
  timeZone?: string;
  /** How many days to show. */
  view?: BerthPlanView;
  /** @default "3" */
  defaultView?: BerthPlanView;
  onViewChange?: (view: BerthPlanView) => void;
  /** The first day that is shown, "2026-12-23". */
  date?: string;
  defaultDate?: string;
  onDateChange?: (day: string) => void;
  /** Minutes that moves jump by. @default 30 */
  snap?: number;
  /** Meters that moves jump by. @default 5 */
  snapMeters?: number;
  /** Two vessels in one place: say so, or forbid it. @default "warn" */
  whenBusy?: "warn" | "block";
  /** Your own rules. A text forbids the place and says why, `{ warning }` only tells. */
  check?: (
    vessel: BerthVessel,
    place: BerthPlace,
  ) => string | { warning: string } | null | undefined;
  /**
   * Saves a move. When the promise fails, she glides back and the message of the error is shown.
   * Leave it out for a plan people only read.
   */
  onChange?: (change: BerthChange) => Saving;
  /** How many cranes the quay has. Adds a row that says how many are needed when. */
  cranes?: number;
  /** The vessel that the rest of the page is about. */
  selected?: string | null;
  /** Runs when people open a vessel. */
  onSelect?: (vessel: BerthVessel) => void;
  /** More in the details of a vessel, such as a link to her voyage. */
  renderDetails?: (vessel: BerthVessel) => ReactNode;
  /** Beside the zoom, such as a filter. */
  toolbar?: ReactNode;
  /** How tall the quay is drawn, in pixels. @default 440 */
  height?: number;
  className?: string;
}

const VIEWS = [1, 3, 7];
const LIGHT =
  "rounded-event border border-event-blue-border bg-event-blue-background text-event-blue-text";
const SOLID =
  "rounded-event border border-event-blue-solid bg-event-blue-solid text-event-blue-solid-text";
const GONE =
  "rounded-event border border-event-gray-solid bg-event-gray-solid text-event-gray-solid-text";
const LINE = 16;
/** Room for the meters beside the quay. */
const METERS = 56;

/** Light while she is expected, solid while she is alongside, gray once she has left. */
const lookOf = (vessel: BerthVessel, now: number) =>
  vessel.state !== "actual" ? LIGHT : readDate(vessel.end).getTime() <= now ? GONE : SOLID;

/**
 * The quay in meters down the side and time along the top. Every vessel is a block of her real
 * length. Drag her to another place or time and it says what is wrong before she is put down: an
 * overlap, too little space, too little water. The drawing beside the plan shows the quay from
 * above, at this moment or at the time in the hand. On a phone it becomes a list.
 */
export function BerthPlan({
  label,
  quay,
  vessels,
  closures = [],
  tide,
  clearance = 15,
  underKeel = 1,
  timeZone,
  view: givenView,
  defaultView = "3",
  onViewChange,
  date: givenDate,
  defaultDate,
  onDateChange,
  snap = 30,
  snapMeters = 5,
  whenBusy = "warn",
  check,
  onChange,
  cranes,
  selected = null,
  onSelect,
  renderDetails,
  toolbar,
  height = 440,
  className,
}: BerthPlanProps): ReactElement {
  const words = useWords("berthPlan", berthPlanWords);
  const common = useWords("shipping", shippingWords);
  const plans = useWords("quayPlans", quayPlanWords);
  const schedule = useWords("schedule", scheduleWords);
  const times = useWords("clock", clockWords);
  const clock = useClock(timeZone);
  const zone = clock.timeZone;
  const settings = useFormat();
  const { locale } = settings;
  const now = useNow();
  const today = toDay(now, zone);
  const [frame, width] = useWidth<HTMLElement>();
  const phone = width > 0 && width < 560;
  const [ownView, setOwnView] = useState(defaultView);
  const [ownDate, setOwnDate] = useState(defaultDate ?? today);
  const view = givenView ?? ownView;
  const date = givenDate ?? ownDate;
  const days = Number(view);
  const [open, setOpen] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const helpId = useId();
  const pending = usePending(vessels);
  const placed = useMemo(
    () => pending.shown.filter((each) => each.position !== undefined),
    [pending.shown],
  );

  const water = width < 760 ? 40 : 62;
  const names = (width < 760 ? 74 : 100) + METERS + water;
  const room = Math.max(0, width - names - 2);
  const least = days === 1 ? 24 * 44 : days === 3 ? 3 * 250 : 7 * 128;
  const scale = useMemo(
    () => makeScale({ from: date, days, width: Math.max(room, least, 1), timeZone: zone }),
    [date, days, room, least, zone],
  );
  const perMeter = height / quay.length;
  const lastDay = addDays(date, days - 1);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el || scale.width <= room + 1) return;
    const at = Date.now();
    el.scrollLeft = scale.shows(at, at + 1) ? Math.max(0, scale.x(at) - room / 3) : 0;
  }, [scale, room]);

  const canMove = (vessel: BerthVessel) =>
    Boolean(onChange) &&
    !vessel.locked &&
    !(vessel.state === "actual" && readDate(vessel.end).getTime() <= now);
  const rules: BerthRules = { quay, closures, tide, clearance, underKeel };
  const problemsOf = (vessel: BerthVessel, spot: Spot) =>
    berthProblems(vessel, spot, placed, rules, clock.time, settings);
  const place = (spot: Spot): BerthPlace => ({
    position: spot.row,
    start: new Date(spot.from),
    end: new Date(spot.to),
  });
  const judge = (vessel: BerthVessel, spot: Spot) => {
    const found = problemsOf(vessel, spot);
    const said = check?.(vessel, place(spot));
    const blocked =
      typeof said === "string" || (whenBusy === "block" && overlapsAny(vessel, spot, placed));
    if (said) found.unshift(typeof said === "string" ? said : said.warning);
    if (vessel.state !== "actual" && spot.from < now) found.push(words.inThePast);
    return { words: found, blocked };
  };
  const wrong = useMemo(() => {
    const all = new Map<string, string[]>();
    for (const vessel of placed) {
      if (vessel.state === "actual" && readDate(vessel.end).getTime() < now) continue;
      const found = berthProblems(
        vessel,
        spotOf(vessel),
        placed,
        { quay, closures, tide, clearance, underKeel },
        clock.time,
        settings,
      );
      if (found.length > 0) all.set(vessel.id, found);
    }
    return all;
  }, [placed, quay, closures, tide, clearance, underKeel, clock, now, settings]);

  const commit = (vessel: BerthVessel, spot: Spot) => {
    const to = place(spot);
    pending.run([{ id: vessel.id, to }], () => onChange?.({ vessel, ...to }), vessel.name);
    announce(words.isNowAt(vessel.name, say(vessel, spot)));
  };
  const say = (vessel: BerthVessel, spot: Spot) =>
    `${writePlace(quay, spot.row, vessel.length, words)}, ${clock.when({ start: new Date(spot.from), end: new Date(spot.to) })}`;
  const most = (vessel: BerthVessel) => Math.max(0, quay.length - vessel.length);

  const shown = useMemo(
    () =>
      placed
        .map((item) => ({ item, spot: spotOf(item) }))
        .filter(({ item, spot }) => {
          const planned = item.planned && {
            from: readDate(item.planned.start).getTime(),
            to: readDate(item.planned.end).getTime(),
          };
          return (
            scale.shows(spot.from, spot.to) || (planned && scale.shows(planned.from, planned.to))
          );
        })
        .sort((a, b) => a.spot.from - b.spot.from || a.spot.row - b.spot.row),
    [placed, scale],
  );

  const topBar = RULER + (tide ? TIDE : 0) + 1;
  const { held, on, still, tabStop } = useHand<BerthVessel>({
    box,
    body,
    scale,
    step: snap,
    items: shown,
    rowAt: (y) => y / perMeter,
    yOf: (row) => row * perMeter,
    settle: (vessel, row) =>
      Math.max(0, Math.min(most(vessel), Math.round(row / snapMeters) * snapMeters)),
    nextRow: (vessel, row, by) =>
      Math.max(0, Math.min(most(vessel), row + by * Math.max(snapMeters, 5))),
    title: (vessel) => vessel.name,
    freedom: (vessel) => {
      const free = canMove(vessel);
      const here = vessel.state === "actual";
      return { start: free && !here, end: free, row: free && !here };
    },
    judge,
    commit,
    say,
    open: (id) => {
      setOpen(id);
      const vessel = id && placed.find((each) => each.id === id);
      if (vessel) onSelect?.(vessel);
    },
    covered: { left: names, top: topBar, bottom: cranes ? 45 : 0 },
    bring:
      onChange && !phone
        ? (carried) => {
            const item = pending.shown.find((each) => each.id === carried.id);
            return item ? { item, minutes: carried.minutes } : null;
          }
        : undefined,
  });

  const capacity = useMemo(
    () => (cranes ? cranesNeeded(placed, cranes, scale, clock) : []),
    [cranes, placed, scale, clock],
  );
  const go = (to: string) => {
    if (givenDate === undefined) setOwnDate(to);
    onDateChange?.(to);
  };
  const nowX = now >= scale.from && now < scale.to ? scale.x(now) : null;
  const opened = open ? (pending.shown.find((each) => each.id === open) ?? null) : null;
  const meters = (value: number) => common.meters(Math.round(value).toLocaleString(locale));

  // What lies at the quay at this moment, or at the time of what is in the hand.
  const moment = held ? held.spot.from : Math.max(scale.from, Math.min(scale.to - MINUTE, now));
  const alongside = [
    ...placed
      .filter((each) => each.id !== held?.item.id)
      .map((item) => ({ item, spot: spotOf(item) })),
    ...(held ? [{ item: held.item, spot: held.spot }] : []),
  ].filter(({ spot }) => spot.from <= moment && spot.to > moment);

  const heldBox = held && {
    x: scale.x(held.spot.from),
    y: held.spot.row * perMeter,
    width: Math.max(6, scale.x(held.spot.to) - scale.x(held.spot.from) - 1),
    height: held.item.length * perMeter,
  };
  const gaps = held ? gapsAround(held.item, held.spot, placed, quay) : [];

  return (
    <section aria-label={label} className={cn("min-w-0", className)} ref={frame}>
      <ScheduleToolbar
        title={days === 1 ? clock.longDay(date) : clock.range(date, lastDay)}
        step={days === 1 ? "day" : days}
        onStep={(by) => go(addDays(date, by * days))}
        onToday={() => go(today)}
        atToday={today >= date && today <= lastDay}
        views={VIEWS.map((each) => ({ value: String(each), label: plans.view(each) }))}
        view={view}
        onView={(next) => {
          if (givenView === undefined) setOwnView(next as BerthPlanView);
          onViewChange?.(next as BerthPlanView);
        }}
        clock={clock}
        zoneAt={scale.from}
      >
        {toolbar}
      </ScheduleToolbar>
      <SaveFailure failure={pending.failure} onDismiss={pending.forget} />
      {phone ? (
        <BerthList
          now={now}
          vessels={shown.filter(({ spot }) => scale.shows(spot.from, spot.to)).map((e) => e.item)}
          problems={wrong}
          clock={clock}
          where={(vessel) => writePlace(quay, vessel.position ?? 0, vessel.length, words)}
          onOpen={(vessel) => {
            setOpen(vessel.id);
            onSelect?.(vessel);
          }}
          body={body}
        />
      ) : (
        width > 0 && (
          <div
            ref={box}
            className="relative isolate overflow-auto overscroll-x-contain rounded-schedule border border-schedule-border bg-schedule-background"
          >
            <div className="sticky top-0 z-30 flex" style={{ width: names + scale.width }}>
              <div
                className="sticky left-0 z-10 flex shrink-0 flex-col border-schedule-line-strong border-e border-b bg-schedule-background type-label-01 text-schedule-text"
                style={{ width: names }}
              >
                <div
                  className="flex items-end justify-between ps-3 pb-1.5"
                  style={{ height: RULER }}
                >
                  <span className="font-medium">{words.quay}</span>
                  <span className="text-center tabular-nums" style={{ width: water }}>
                    {held || moment !== now ? clock.time(moment) : common.now}
                  </span>
                </div>
                {tide && (
                  <div
                    className="flex items-center border-schedule-line border-t ps-3"
                    style={{ height: TIDE }}
                  >
                    {words.tide}
                  </div>
                )}
              </div>
              <div className="border-schedule-line-strong border-b bg-schedule-background">
                <TimeRuler
                  scale={scale}
                  clock={clock}
                  today={today}
                  now={now}
                  flag={
                    held && {
                      x: Math.max(48, scale.x(held.how === "end" ? held.spot.to : held.spot.from)),
                      words: clock.times(held.spot.from, held.spot.to),
                    }
                  }
                  inset={names}
                />
                {tide && (
                  <div className="border-schedule-line border-t">
                    <TideStrip
                      tide={tide}
                      scale={scale}
                      clock={clock}
                      need={deepest(held?.item ?? opened)}
                      underKeel={underKeel}
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="relative" style={{ height, width: names + scale.width }}>
              <div
                ref={body}
                className="absolute inset-y-0"
                style={{ left: names, width: scale.width }}
              >
                <RulerLines scale={scale} />
                {quay.berths.map((berth) =>
                  berth.from > 0 ? (
                    <span
                      key={berth.id}
                      aria-hidden
                      className="absolute inset-x-0 h-px bg-schedule-line-strong"
                      style={{ top: berth.from * perMeter }}
                    />
                  ) : null,
                )}
                {closures.map((closure) => {
                  const from = readDate(closure.start).getTime();
                  const to = readDate(closure.end).getTime();
                  if (!scale.shows(from, to)) return null;
                  const x = scale.x(from);
                  return (
                    <div
                      key={closure.id}
                      className="absolute overflow-hidden rounded-event border border-schedule-line-strong border-dashed bg-schedule-closed px-2 py-1 type-label-01 text-schedule-text"
                      style={{
                        left: x,
                        width: scale.x(to) - x,
                        top: closure.from * perMeter,
                        height: (closure.to - closure.from) * perMeter,
                      }}
                    >
                      <span
                        className="sticky inline-block max-w-full truncate"
                        style={{ left: names + 8 }}
                      >
                        {closure.label}
                        <span className="sr-only">
                          {`, ${words.closed(meters(closure.from), meters(closure.to), clock.when(closure))}`}
                        </span>
                      </span>
                    </div>
                  );
                })}
                {held && tide && held.item.draft !== undefined && (
                  <Passable
                    windows={tideWindows(tide, deepest(held.item) ?? 0, underKeel)}
                    scale={scale}
                  />
                )}
                {nowX !== null && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 w-px bg-schedule-now"
                    style={{ left: nowX }}
                  />
                )}
                <ul key={`${view} ${date}`} aria-label={label} className="m-0 list-none p-0">
                  {shown.map(({ item, spot }) => {
                    const x = scale.x(spot.from);
                    const wide = Math.max(6, scale.x(spot.to) - x - 1);
                    const tall = Math.max(18, item.length * perMeter);
                    const problems = wrong.get(item.id) ?? [];
                    const free = canMove(item);
                    const plan = item.planned && {
                      from: readDate(item.planned.start).getTime(),
                      to: readDate(item.planned.end).getTime(),
                      row: item.planned.position,
                    };
                    const away =
                      plan &&
                      (plan.from !== spot.from || plan.to !== spot.to || plan.row !== spot.row);
                    return (
                      <PlanBar<BerthVessel>
                        key={item.id}
                        item={item}
                        x={x}
                        y={spot.row * perMeter}
                        width={wide}
                        height={tall}
                        words={[
                          item.name,
                          say(item, spot),
                          item.state !== "actual"
                            ? words.expected
                            : spot.to <= now
                              ? words.left
                              : words.alongside,
                          item.locked ? times.locked : "",
                          ...problems,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                        tip={[
                          item.name,
                          writePlace(quay, spot.row, item.length, words),
                          clock.when(item),
                        ].join("\n")}
                        look={lookOf(item, now)}
                        trace={held?.item.id === item.id}
                        selected={open === item.id || selected === item.id}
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
                              className="pointer-events-none absolute -z-10 rounded-event border border-event-trace"
                              style={{
                                left: scale.x(plan.from) - x,
                                width: Math.max(6, scale.x(plan.to) - scale.x(plan.from)),
                                top: (plan.row - spot.row) * perMeter,
                                height: tall,
                              }}
                            />
                          ) : undefined
                        }
                      >
                        <VesselWords
                          vessel={item}
                          spot={spot}
                          width={wide}
                          height={tall}
                          inset={names}
                          problem={problems[0]}
                          clock={clock}
                        />
                      </PlanBar>
                    );
                  })}
                </ul>
                {held && heldBox && (
                  <>
                    {gaps.map((gap) => (
                      <GapMark
                        key={gap.side}
                        x={heldBox.x + Math.min(heldBox.width, 120) / 2}
                        top={gap.from * perMeter}
                        height={(gap.to - gap.from) * perMeter}
                        words={common.meters(String(Math.round(gap.to - gap.from)))}
                        tight={gap.vessel && gap.to - gap.from < clearance}
                      />
                    ))}
                    <PlanGhost
                      {...heldBox}
                      edge={scale.width}
                      look={lookOf(held.item, now)}
                      verdict={held.verdict}
                      above={heldBox.y + heldBox.height > height - 70}
                    >
                      <VesselWords
                        vessel={held.item}
                        spot={held.spot}
                        width={heldBox.width}
                        height={heldBox.height}
                        clock={clock}
                      />
                    </PlanGhost>
                  </>
                )}
              </div>
              <div
                className="pointer-events-none sticky left-0 z-20 h-full border-schedule-line-strong border-e bg-schedule-background"
                style={{ width: names }}
              >
                {quay.berths.map((berth) => (
                  <div
                    key={berth.id}
                    className={cn(
                      "absolute left-0 flex flex-col ps-3 pe-1 pt-1.5",
                      berth.from > 0 && "border-schedule-line-strong border-t",
                    )}
                    style={{
                      top: berth.from * perMeter,
                      height: (berth.to - berth.from) * perMeter,
                      width: names - water - METERS,
                    }}
                  >
                    <span className="truncate type-body-compact-01 font-medium text-schedule-title">
                      {berth.name}
                    </span>
                    {berth.depth !== undefined && (
                      <span className="truncate type-label-01 text-schedule-text">
                        {words.depth(String(berth.depth))}
                      </span>
                    )}
                  </div>
                ))}
                <QuayFromAbove
                  length={quay.length}
                  bollards={quay.bollards ?? 25}
                  perMeter={perMeter}
                  height={height}
                  water={water}
                  vessels={alongside}
                  held={held?.item.id}
                  berths={quay.berths.map((each) => each.from)}
                  write={meters}
                />
                {held && (
                  <span
                    className="absolute flex h-5 -translate-y-1/2 items-center rounded-[3px] bg-tooltip-background px-1.5 type-label-01 text-tooltip-text tabular-nums"
                    style={{ top: Math.max(10, held.spot.row * perMeter), right: water + 4 }}
                  >
                    {meters(held.spot.row)}
                  </span>
                )}
              </div>
            </div>
            {cranes !== undefined && (
              <div
                className="sticky bottom-0 z-20 flex border-schedule-line-strong border-t bg-schedule-background"
                style={{ width: names + scale.width }}
              >
                <div
                  className="sticky left-0 z-10 flex shrink-0 items-center border-schedule-line-strong border-e bg-schedule-background px-3 type-label-01 font-medium text-schedule-title"
                  style={{ width: names }}
                >
                  {words.freeCranes}
                </div>
                <CapacityRow
                  label={words.freeCranes}
                  hideLabel
                  className="flex-1"
                  spans={capacity}
                  place={(span) => {
                    const left = scale.x(span.from ?? 0);
                    return { left, width: scale.x(span.to ?? 0) - left };
                  }}
                />
              </div>
            )}
          </div>
        )
      )}
      <p id={helpId} hidden>
        {onChange ? words.help : schedule.helpReadOnly}
      </p>
      <BerthDetails
        vessel={opened}
        anchor={() =>
          body.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(open ?? "")}"]`) ??
          null
        }
        onClose={() => setOpen(null)}
        clock={clock}
        quay={quay}
        problems={wrong.get(open ?? "") ?? []}
        judge={judge}
        onMove={opened && canMove(opened) ? commit : undefined}
      >
        {opened && renderDetails?.(opened)}
      </BerthDetails>
    </section>
  );
}

const deepest = (vessel: BerthVessel | null | undefined): number | undefined =>
  vessel?.draft === undefined ? undefined : Math.max(vessel.draft, vessel.draftOut ?? 0);

/** What a block says: the name first, then as much as fits. */
function VesselWords({
  vessel,
  spot,
  width,
  height,
  inset,
  problem,
  clock,
}: {
  vessel: BerthVessel;
  spot: Spot;
  width: number;
  height: number;
  inset?: number;
  /** What is wrong first of all. */
  problem?: string;
  clock: Clock;
}): ReactElement | null {
  const plans = useWords("quayPlans", quayPlanWords);
  const times = useWords("clock", clockWords);
  if (width < 24) return null;
  const day = (at: number) => clock.weekday(toDay(at, clock.timeZone));
  const from = day(spot.from);
  const to = day(spot.to);
  // A line without room is left out, because half a time says nothing. The problem may be cut.
  const fits = (line: string) => line.length * 6.4 <= width - 16;
  const voyage = [vessel.voyage, vessel.service].filter(Boolean).join(", ");
  const more = [
    fits(voyage) ? voyage : (vessel.voyage ?? ""),
    from === to
      ? clock.times(spot.from, spot.to)
      : times.to(`${from} ${clock.time(spot.from)}`, `${to} ${clock.time(spot.to)}`),
    [
      vessel.cranes && plans.cranes(vessel.cranes),
      vessel.moves && plans.moves(vessel.moves, vessel.moves.toLocaleString(clock.locale)),
    ]
      .filter(Boolean)
      .join(", "),
  ].filter((line) => line && fits(line));
  const lines = [...(problem ? [problem] : []), ...more].slice(
    0,
    Math.max(0, Math.floor((height - 6 - LINE) / LINE)),
  );
  return (
    <span
      aria-hidden
      data-from={spot.from}
      className={cn(
        "flex max-w-full flex-col items-start px-2 py-[3px] text-start",
        inset !== undefined && "sticky w-fit",
        "h-full",
      )}
      style={inset === undefined ? undefined : { left: inset + 2 }}
    >
      <span className="flex max-w-full items-center gap-1 type-label-01 font-semibold">
        {problem && <Icon icon={Warning} size="sm" weight="fill" className="shrink-0" />}
        <span className="truncate">{vessel.name}</span>
      </span>
      {lines.map((line) => (
        <span key={line} className="max-w-full truncate type-label-01 tabular-nums">
          {line}
        </span>
      ))}
    </span>
  );
}

/** When a deep vessel can come in or go out: the rest of the time is shaded. */
function Passable({
  windows,
  scale,
}: {
  windows: readonly { from: number; to: number }[];
  scale: TimeScale;
}): ReactElement {
  const shut: { from: number; to: number }[] = [];
  let edge = scale.from;
  for (const each of windows) {
    if (each.to < scale.from || each.from > scale.to) continue;
    if (each.from > edge) shut.push({ from: edge, to: each.from });
    edge = Math.max(edge, each.to);
  }
  if (edge < scale.to) shut.push({ from: edge, to: scale.to });
  return (
    <>
      {shut.map((each) => (
        <span
          key={each.from}
          aria-hidden
          className="pointer-events-none absolute inset-y-0 animate-enter bg-schedule-closed opacity-70 reduced-motion:animate-none"
          style={{ left: scale.x(each.from), width: scale.x(each.to) - scale.x(each.from) }}
        />
      ))}
    </>
  );
}

/** The free quay between the vessel in the hand and the nearest one on each side, in meters. */
function gapsAround(
  vessel: BerthVessel,
  spot: Spot,
  others: readonly BerthVessel[],
  quay: { length: number },
): { side: "before" | "after"; from: number; to: number; vessel: boolean }[] {
  let before = { at: 0, vessel: false };
  let after = { at: quay.length, vessel: false };
  const end = spot.row + vessel.length;
  for (const other of others) {
    if (other.id === vessel.id) continue;
    const there = spotOf(other);
    if (there.from >= spot.to || there.to <= spot.from) continue;
    const far = there.row + other.length;
    if (far <= spot.row && far >= before.at) before = { at: far, vessel: true };
    if (there.row >= end && there.row <= after.at) after = { at: there.row, vessel: true };
  }
  return [
    { side: "before" as const, from: before.at, to: spot.row, vessel: before.vessel },
    { side: "after" as const, from: end, to: after.at, vessel: after.vessel },
  ].filter((each) => each.to > each.from);
}

function GapMark({
  x,
  top,
  height,
  words,
  tight,
}: {
  x: number;
  top: number;
  height: number;
  words: string;
  tight: boolean;
}): ReactElement {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute z-[19] w-px bg-schedule-title"
      style={{ left: x, top, height }}
    >
      <span className="absolute top-0 -left-1 h-px w-[9px] bg-schedule-title" />
      <span className="absolute bottom-0 -left-1 h-px w-[9px] bg-schedule-title" />
      <span
        className={cn(
          "absolute top-1/2 left-2 -translate-y-1/2 whitespace-nowrap rounded-[3px] px-1 type-label-01 font-medium tabular-nums",
          tight
            ? "bg-schedule-clash-background text-schedule-clash-text"
            : "bg-schedule-background text-schedule-title",
        )}
      >
        {words}
      </span>
    </span>
  );
}

/** Meters, bollards, the edge of the quay and the vessels that lie at it, seen from above. */
function QuayFromAbove({
  length,
  bollards,
  perMeter,
  height,
  water,
  vessels,
  held,
  berths,
  write,
}: {
  length: number;
  bollards: number;
  perMeter: number;
  height: number;
  water: number;
  vessels: readonly { item: BerthVessel; spot: Spot }[];
  held?: string;
  /** Where berths start, whose lines are there already. */
  berths: readonly number[];
  write: (meters: number) => string;
}): ReactElement {
  const every = [50, 100, 200, 500].find((each) => each * perMeter >= 26) ?? 1000;
  const marks: number[] = [];
  for (let at = every; at < length; at += every)
    if (berths.every((each) => Math.abs(each - at) * perMeter > 8)) marks.push(at);
  const posts: number[] = [];
  const post = bollards * perMeter >= 5 ? bollards : bollards * 2;
  for (let at = post / 2; at < length; at += post) posts.push(at);
  const wide = water + METERS;
  return (
    <svg
      aria-hidden="true"
      width={wide}
      height={height}
      className="absolute top-0 right-0 overflow-hidden"
    >
      <rect x={METERS} width={water} height={height} className="fill-shipping-water" />
      <rect x={METERS - 6} width={8} height={height} className="fill-shipping-vessel" />
      {berths.map((at) =>
        at > 0 ? (
          <line
            key={at}
            x1={0}
            x2={METERS + 2}
            y1={at * perMeter + 0.5}
            y2={at * perMeter + 0.5}
            className="stroke-schedule-line-strong"
          />
        ) : null,
      )}
      {marks.map((at) => (
        <text
          key={at}
          x={METERS - 10}
          y={at * perMeter + 4}
          textAnchor="end"
          className="fill-schedule-text type-label-01 tabular-nums"
        >
          {write(at)}
        </text>
      ))}
      {posts.map((at) => (
        <circle
          key={at}
          cx={METERS - 2}
          cy={at * perMeter}
          r={1.5}
          className="fill-shipping-hull-line"
        />
      ))}
      {vessels.map(({ item, spot }) => {
        const long = item.length * perMeter;
        const beam = Math.max(9, Math.min(water - 10, long / 6.4));
        return (
          <g
            key={item.id}
            className="transition-[translate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none"
            style={{ translate: `${METERS + 5}px ${spot.row * perMeter}px` }}
          >
            <Hull
              x={0}
              y={0}
              beam={beam}
              length={long}
              bow={item.side === "starboard" ? "end" : "start"}
              className={
                item.id === held
                  ? "fill-event-blue-background stroke-event-blue-border"
                  : "fill-event-blue-solid stroke-event-blue-solid"
              }
              stacks={
                item.id === held ? "stroke-event-blue-border" : "stroke-event-blue-solid-text"
              }
            />
          </g>
        );
      })}
    </svg>
  );
}

/** Cranes that are needed in each part of the day, against how many there are. */
function cranesNeeded(
  vessels: readonly BerthVessel[],
  total: number,
  scale: TimeScale,
  clock: Clock,
): CapacitySpan[] {
  const spans: CapacitySpan[] = [];
  for (const day of scale.days) {
    const ticks = dayTicks(day, 62, scale.timeZone);
    const starts = ticks.length > 0 ? ticks.map((each) => each.at) : [day.from];
    starts.forEach((from, i) => {
      const to = starts[i + 1] ?? day.to;
      const mine = vessels
        .filter((each) => each.cranes)
        .map((each) => ({ ...spotOf(each), cranes: each.cranes ?? 0 }))
        .filter((each) => each.from < to && each.to > from);
      // The most at one moment, which is always when one of them arrives, or at the start.
      const used = Math.max(
        0,
        ...[from, ...mine.map((each) => each.from).filter((at) => at > from)].map((at) =>
          mine
            .filter((each) => each.from <= at && each.to > at)
            .reduce((n, each) => n + each.cranes, 0),
        ),
      );
      spans.push({
        id: String(from),
        label: `${clock.longDay(day.day)}, ${clock.times(from, to)}`,
        used,
        capacity: total,
        from,
        to,
      });
    });
  }
  return spans;
}

/** The plan on a phone: who comes when, day by day. */
function BerthList({
  vessels,
  problems,
  clock,
  where,
  onOpen,
  body,
  now,
}: {
  now: number;
  vessels: readonly BerthVessel[];
  problems: ReadonlyMap<string, readonly string[]>;
  clock: Clock;
  where: (vessel: BerthVessel) => string;
  onOpen: (vessel: BerthVessel) => void;
  body: RefObject<HTMLDivElement | null>;
}): ReactElement {
  const words = useWords("berthPlan", berthPlanWords);
  if (vessels.length === 0)
    return (
      <EmptyState size="sm" title={words.noVessels} headingLevel={4}>
        {words.noVesselsText}
      </EmptyState>
    );
  return (
    <div ref={body}>
      <ul className="m-0 flex list-none flex-col divide-y divide-schedule-line overflow-hidden rounded-schedule border border-schedule-border bg-schedule-background p-0">
        {vessels.map((vessel) => {
          const wrong = problems.get(vessel.id) ?? [];
          return (
            <li key={vessel.id}>
              <button
                type="button"
                data-item={vessel.id}
                aria-haspopup="dialog"
                onClick={() => onOpen(vessel)}
                className="flex w-full cursor-pointer items-center gap-3 bg-transparent px-3 py-2.5 text-start outline-none hover:bg-schedule-background-hover focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2"
              >
                <span aria-hidden className={cn("size-3 shrink-0", lookOf(vessel, now))} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate type-body-compact-01 font-medium text-schedule-title">
                    {vessel.name}
                  </span>
                  <span className="block type-helper-01 text-schedule-text tabular-nums">
                    {where(vessel)}
                  </span>
                  <span className="block type-helper-01 text-schedule-text tabular-nums">
                    {clock.when(vessel)}
                  </span>
                  {wrong.map((each) => (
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
          );
        })}
      </ul>
    </div>
  );
}
