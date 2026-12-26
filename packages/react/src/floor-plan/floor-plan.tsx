import { CalendarCheck, List, MapTrifold, Prohibit, Users, X } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { DatePicker } from "../date-picker/date-picker";
import { EmptyState } from "../empty-state/empty-state";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { fromLocal, toDay, toLocal, useNow } from "../lib/time";
import { useWidth } from "../lib/use-width";
import { useWords, withNode } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { LiveValue } from "../live-value/live-value";
import { Popover, PopoverContent } from "../popover/popover";
import { type Carried, takeIn } from "../schedule/carry";
import { useClock } from "../schedule/clock";
import type { Point } from "../schedule/drag";
import type { Saving, Span } from "../schedule/items";
import { PlaceProblem } from "../schedule/problem";
import { addDays, atHour, MINUTE, snapTo } from "../schedule/time-scale";
import { scheduleWords } from "../schedule/words";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Select, type SelectItems, type SelectOption } from "../select/select";
import { PlaceBox } from "./place-box";
import {
  bookingSpan,
  type Floor,
  type FloorBooking,
  type FloorPlace,
  type PlaceState,
  type PlaceStatus,
  statusOf,
} from "./places";
import { TimeStrip } from "./time-strip";
import { floorPlanWords } from "./words";

/** What a new booking says. */
export interface FloorRequest<Place extends FloorPlace = FloorPlace> {
  place: Place;
  start: Date;
  end: Date;
  /** What was chosen in `bookFor`, such as a job or a person. */
  choice?: string;
}

export interface FloorPlanProps<Place extends FloorPlace = FloorPlace> {
  /** Names the plan, in Title Case: "New York Office". */
  label: string;
  /** One or more drawings, each with its places. */
  floors: readonly (Omit<Floor, "places"> & { places: readonly Place[] })[];
  /** What is taken, on every floor. */
  bookings: readonly FloorBooking[];
  /** The `id` of the floor to show, when your app decides. */
  floor?: string;
  /** Called when people go to another floor. */
  onFloorChange?: (id: string) => void;
  /** The day at first, "2026-12-23". @default today */
  defaultDate?: string;
  /** The start at first, as hours after midnight. @default now, or the first hour */
  defaultHour?: number;
  /** Called when people choose another time, to load the bookings of that day. */
  onTimeChange?: (time: { start: Date; end: Date }) => void;
  /** The part of the day that can be chosen. @default [7, 19] */
  hours?: readonly [number, number];
  /** How long people can take a place, in minutes. 0 stands for the whole day. @default [30, 60, 120, 240, 0] */
  lengths?: readonly number[];
  /** How long at first, in minutes. @default 60 */
  defaultLength?: number;
  /** Minutes between two starts. @default 30 */
  step?: number;
  /** The clock of the place this is about. @default the app's, else the person's own */
  timeZone?: string;
  /** Takes a place. When the promise fails, it is free again and the message is shown. */
  onBook?: (request: FloorRequest<Place>) => Saving;
  /** The button, in Title Case. @default "Book" */
  bookLabel?: string;
  /** Asks who or what it is for, such as a job for a vehicle bay. */
  bookFor?: { label: string; options: SelectItems };
  /** Lets people give back a place that is `mine`. */
  onCancel?: (booking: FloorBooking) => Saving;
  /** What the places are together: "bays", "desks". @default "places" */
  unit?: string;
  /** Opens as a drawing or as a list. A phone starts with the list. */
  defaultView?: "plan" | "list";
  /** More in the details of a place. */
  renderDetails?: (place: Place, status: PlaceStatus) => ReactNode;
  toolbar?: ReactNode;
  /** The drawing gets no higher than this. @default 560 */
  maxHeight?: number;
  /** The level of the headings in the list. @default 3 */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

/**
 * Desks, rooms, vehicle bays or parking spaces where they really are. Slide along the ruler to
 * look at another time: white is free, filled is taken, and a place that is taken for part of
 * the time is filled for that part. Press one to see its day and to book it. The list shows the
 * same places in words.
 */
export function FloorPlan<Place extends FloorPlace = FloorPlace>({
  label,
  floors,
  bookings,
  floor: givenFloor,
  onFloorChange,
  defaultDate,
  defaultHour,
  onTimeChange,
  hours = [7, 19],
  lengths = [30, 60, 120, 240, 0],
  defaultLength = 60,
  step = 30,
  timeZone,
  onBook,
  bookLabel: givenBook,
  bookFor,
  onCancel,
  unit: givenUnit,
  defaultView,
  renderDetails,
  toolbar,
  maxHeight = 560,
  headingLevel = 3,
  className,
}: FloorPlanProps<Place>): ReactElement {
  const words = useWords("floorPlan", floorPlanWords);
  const shared = useWords("schedule", scheduleWords);
  const bookLabel = givenBook ?? words.book;
  const unit = givenUnit ?? words.unit;
  const Heading = `h${headingLevel}` as const;
  const clock = useClock(timeZone);
  const zone = clock.timeZone;
  const now = useNow();
  const today = toDay(now, zone);
  const [frame, width] = useWidth<HTMLDivElement>();
  const phone = width > 0 && width < 560;
  const [innerFloor, setInnerFloor] = useState(floors[0]?.id);
  const floor = floors.find((each) => each.id === (givenFloor ?? innerFloor)) ?? floors[0];
  const [day, setDay] = useState(defaultDate ?? today);
  const [length, setLength] = useState(defaultLength);
  const [innerView, setInnerView] = useState(defaultView);
  const view = innerView ?? (phone ? "list" : "plan");
  const [from0, to0] = hours;
  const dayStart = atHour(day, from0, zone);
  const dayEnd = atHour(day, to0, zone);
  const [start, setStart] = useState(() => {
    const at = defaultHour === undefined ? snapTo(now, step, zone) : atHour(day, defaultHour, zone);
    return at >= dayStart && at < dayEnd ? at : dayStart;
  });
  const time = useMemo<Span>(() => {
    if (length === 0) return { from: dayStart, to: dayEnd };
    const from = Math.max(dayStart, Math.min(start, dayEnd - length * MINUTE));
    return { from, to: from + length * MINUTE };
  }, [length, start, dayStart, dayEnd]);

  // What is being saved shows at once, and goes away again when saving fails.
  const [extra, setExtra] = useState<readonly FloorBooking[]>([]);
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [failure, setFailure] = useState<string | null>(null);
  const shown = useMemo(
    () => [...bookings.filter((each) => !hidden.includes(each.id)), ...extra],
    [bookings, hidden, extra],
  );
  const places = (floor?.places ?? []) as readonly Place[];
  const status = useMemo(
    () => new Map(places.map((place) => [place.id, statusOf(place, shown, time)])),
    [places, shown, time],
  );
  const get = (id: string) => status.get(id) as PlaceStatus;
  const usable = places.filter((place) => !place.closed);
  const free = usable.filter((place) => get(place.id).state === "free").length;
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [over, setOver] = useState<{ carried: Carried; place: Place | null } | null>(null);
  const body = useRef<HTMLUListElement>(null);
  const chosen = places.find((place) => place.id === open);
  const listId = useId();

  const spans = useMemo(() => {
    const ids = new Set(places.filter((place) => !place.closed).map((place) => place.id));
    return shown
      .filter((each) => ids.has(each.place))
      .map((each) => ({ place: each.place, ...bookingSpan(each) }));
  }, [places, shown]);
  const fullness = (cell: Span) => {
    const taken = new Set(
      spans.filter((each) => each.from < cell.to && each.to > cell.from).map((each) => each.place),
    );
    return usable.length === 0 ? 0 : taken.size / usable.length;
  };

  const moveTo = (next: number, on = day) => {
    setStart(next);
    if (on !== day) setDay(on);
    const span =
      length === 0
        ? { from: atHour(on, from0, zone), to: atHour(on, to0, zone) }
        : { from: next, to: next + length * MINUTE };
    onTimeChange?.({ start: new Date(span.from), end: new Date(span.to) });
  };
  const goDay = (to: string) => {
    // The same time of day on the other one.
    const minutes = (start - dayStart) / MINUTE;
    moveTo(atHour(to, from0, zone) + minutes * MINUTE, to);
  };

  const save = (saving: Saving, undo: () => void, what: string) => {
    if (!saving) return undo();
    saving.then(undo, (error: unknown) => {
      undo();
      const reason = error instanceof Error && error.message ? error.message : shared.notSaved;
      setFailure(`${what} ${reason}`);
      announce(`${what} ${reason}`, "assertive");
    });
  };
  const optionOf = (value: string | undefined): SelectOption | undefined =>
    bookFor?.options
      .flatMap((each) => ("options" in each ? [...each.options] : [each]))
      .find((each) => each.value === value);
  const book = (place: Place, span: Span, choice?: string, title?: string) => {
    setFailure(null);
    const temp: FloorBooking = {
      id: `saving ${place.id} ${span.from}`,
      place: place.id,
      start: new Date(span.from),
      end: new Date(span.to),
      title: title ?? optionOf(choice)?.label ?? words.you,
      mine: !bookFor && !title,
    };
    setExtra((all) => [...all, temp]);
    announce(words.booked(place.name, clock.times(span.from, span.to)));
    save(
      onBook?.({ place, start: new Date(span.from), end: new Date(span.to), choice }),
      () => setExtra((all) => all.filter((each) => each !== temp)),
      words.notBooked(place.name),
    );
  };
  const cancel = (booking: FloorBooking, place: Place) => {
    setFailure(null);
    setHidden((all) => [...all, booking.id]);
    announce(words.givenBack(place.name));
    save(
      onCancel?.(booking),
      () => setHidden((all) => all.filter((each) => each !== booking.id)),
      words.stillYours(place.name),
    );
  };

  // Work from an Unplanned List can be dropped on a free place.
  const land = useRef<Parameters<typeof takeIn>[0] | null>(null);
  const boxOf = (at: Point) =>
    places.find((place) => {
      const el = body.current
        ?.querySelector(`[data-place="${CSS.escape(place.id)}"]`)
        ?.getBoundingClientRect();
      return el && at.x >= el.left && at.x <= el.right && at.y >= el.top && at.y <= el.bottom;
    }) ?? null;
  const spanFor = (carried: Carried): Span => ({
    from: time.from,
    to: time.from + carried.minutes * MINUTE,
  });
  const canTake = (place: Place, carried: Carried) =>
    statusOf(place, shown, spanFor(carried)).state === "free";
  land.current = {
    // The places lie on the drawing, so the list of them has no height of its own.
    element: () => body.current?.parentElement ?? null,
    over: (carried, at) => setOver(at ? { carried, place: boxOf(at) } : null),
    drop: (carried, at) => {
      const place = boxOf(at);
      if (!place || !canTake(place, carried)) return false;
      book(place, spanFor(carried), carried.id, carried.title);
      return true;
    },
  };
  const takes = Boolean(onBook) && Boolean(bookFor);
  useEffect(() => {
    if (!takes) return;
    return takeIn({
      element: () => land.current?.element() ?? null,
      over: (carried, at) => land.current?.over(carried, at),
      drop: (carried, at) => land.current?.drop(carried, at) ?? false,
    });
  }, [takes]);

  const wordsOf = (place: Place): string => {
    const { state, bookings: here, next } = get(place.id);
    const who = here
      .map(({ booking, span }) => `${booking.title}, ${clock.times(span.from, span.to)}`)
      .join(", ");
    return [
      place.name,
      place.kind,
      place.seats ? words.seats(place.seats) : "",
      state === "closed" ? words.closedBecause(place.closed as string) : words[state].toLowerCase(),
      who,
      state === "free" && next !== null && next < dayEnd ? words.until(clock.time(next)) : "",
    ]
      .filter(Boolean)
      .join(", ");
  };
  const shortOf = (place: Place): string => {
    const { state, bookings: here, free: gap, next } = get(place.id);
    if (state === "closed") return place.closed as string;
    if (state === "free")
      return next !== null && next < dayEnd ? words.freeUntil(clock.time(next)) : words.free;
    const first = here[0];
    if (state === "partly" && gap) return words.freeFrom(clock.times(gap.from, gap.to));
    return first ? words.takenUntil(first.booking.title, clock.time(first.span.to)) : "";
  };

  const press = (event: KeyboardEvent, place: Place) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      event.key
    ];
    if (!way) return;
    event.preventDefault();
    const [dx, dy] = way as [number, number];
    const middle = (each: FloorPlace) => ({
      x: each.x + each.width / 2,
      y: each.y + each.height / 2,
    });
    const here = middle(place);
    let best: Place | undefined;
    let least = Number.POSITIVE_INFINITY;
    for (const each of places) {
      if (each === place) continue;
      const there = middle(each);
      const along = (there.x - here.x) * dx + (there.y - here.y) * dy;
      const aside = Math.abs((there.x - here.x) * dy) + Math.abs((there.y - here.y) * dx);
      if (along <= 1 || aside > along * 3) continue;
      const far = along + aside * 2;
      if (far < least) {
        least = far;
        best = each;
      }
    }
    if (!best) return;
    setActive(best.id);
    body.current?.querySelector<HTMLElement>(`[data-place="${CSS.escape(best.id)}"]`)?.focus();
  };

  if (!floor)
    return (
      <EmptyState size="sm" title={words.empty} headingLevel={4}>
        {words.emptyText}
      </EmptyState>
    );

  const zoom = Math.min(Math.max(1, width) / floor.width, maxHeight / floor.height);
  // On a narrow screen the drawing scrolls instead of getting too small to press.
  const scale = phone ? Math.max(zoom, 560 / floor.width) : zoom;
  const tabStop = active && places.some((place) => place.id === active) ? active : places[0]?.id;
  const kinds = new Set(places.map((place) => place.kind));
  const writeLength = (minutes: number) => (minutes === 0 ? words.wholeDay : clock.length(minutes));

  return (
    <section
      aria-label={label}
      ref={frame}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        {floors.length > 1 && (
          <SegmentedControl
            aria-label={words.floor}
            options={floors.map((each) => ({ value: each.id, label: each.name }))}
            value={floor.id}
            onValueChange={(id) => {
              if (givenFloor === undefined) setInnerFloor(id);
              onFloorChange?.(id);
            }}
          />
        )}
        <div className="w-48">
          <DatePicker
            aria-label={words.day}
            value={toLocal(day)}
            onValueChange={(date) => date && goDay(fromLocal(date))}
          />
        </div>
        {lengths.length > 1 && (
          <div className="w-32">
            <Select
              aria-label={words.howLong}
              value={String(length)}
              onValueChange={(value) => setLength(Number(value))}
              items={lengths.map((each) => ({ value: String(each), label: writeLength(each) }))}
            />
          </div>
        )}
        <span className="type-body-compact-01 text-floor-text tabular-nums" aria-live="polite">
          {withNode((slot) => words.freeOf(slot, usable.length, unit), <LiveValue value={free} />)}
        </span>
        <div className="ms-auto flex flex-wrap items-center gap-2">
          {toolbar}
          <SegmentedControl
            aria-label={shared.view}
            options={[
              { value: "plan", label: words.plan, icon: MapTrifold },
              { value: "list", label: words.list, icon: List },
            ]}
            value={view}
            onValueChange={(next) => setInnerView(next as "plan" | "list")}
          />
        </div>
      </div>
      {length !== 0 && (
        <TimeStrip
          day={day}
          hours={hours}
          step={step}
          time={time}
          onTime={(from) => moveTo(from)}
          fullness={fullness}
          clock={clock}
          today={today}
          now={now}
          says={words.freeOf(free, usable.length, unit)}
        />
      )}
      {failure && (
        <div className="flex animate-enter items-center gap-2 reduced-motion:animate-none">
          <PlaceProblem words={[failure]} blocked />
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label={shared.dismiss}
            onClick={() => setFailure(null)}
            {...hint(shared.dismiss)}
          >
            <Icon icon={X} />
          </Button>
        </div>
      )}
      {view === "plan"
        ? width > 0 && (
            <div
              className="max-w-full overflow-x-auto rounded-floor border border-floor-border bg-floor-background"
              style={{ width: "fit-content" }}
            >
              <div
                className="relative"
                style={{
                  width: Math.floor(floor.width * scale) - 2,
                  height: Math.floor(floor.height * scale),
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox={`0 0 ${floor.width} ${floor.height}`}
                  className="absolute inset-0 size-full"
                  fill="none"
                >
                  {(floor.walls ?? []).map((line) => (
                    <polyline
                      key={line.join(" ")}
                      points={line.map((point) => point.join(",")).join(" ")}
                      vectorEffect="non-scaling-stroke"
                      strokeWidth={3}
                      strokeLinejoin="round"
                      strokeLinecap="square"
                      className="stroke-floor-wall"
                    />
                  ))}
                </svg>
                {(floor.labels ?? []).map((each) => (
                  <span
                    key={each.text}
                    aria-hidden
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap type-label-01 text-floor-label"
                    style={{ left: each.x * scale, top: each.y * scale }}
                  >
                    {each.text}
                  </span>
                ))}
                <ul ref={body} className="m-0 list-none p-0" aria-label={`${label}, ${floor.name}`}>
                  {places.map((place) => (
                    <PlaceBox
                      key={place.id}
                      place={place}
                      status={get(place.id)}
                      time={time}
                      scale={scale}
                      words={wordsOf(place)}
                      short={shortOf(place)}
                      selected={open === place.id}
                      tabStop={tabStop === place.id}
                      landing={
                        over?.place?.id === place.id
                          ? canTake(place, over.carried)
                            ? "yes"
                            : "no"
                          : over
                            ? "maybe"
                            : undefined
                      }
                      landingWords={over?.carried.title}
                      onOpen={() => setOpen(place.id)}
                      onFocus={() => setActive(place.id)}
                      onKeyDown={(event) => press(event, place)}
                    />
                  ))}
                </ul>
              </div>
            </div>
          )
        : (["free", "partly", "mine", "taken", "closed"] as const).map((state) => {
            const mine = places.filter((place) => get(place.id).state === state);
            if (mine.length === 0) return null;
            return (
              <section
                key={state}
                aria-labelledby={`${listId}-${state}`}
                className="flex flex-col gap-1.5"
              >
                <Heading
                  id={`${listId}-${state}`}
                  className="m-0 flex items-baseline gap-2 type-heading-compact-01 text-floor-title"
                >
                  {words[state]}
                  <span className="type-label-01 text-floor-text tabular-nums">{mine.length}</span>
                </Heading>
                <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-px overflow-hidden rounded-floor border border-floor-border bg-floor-border p-0">
                  {mine.map((place) => (
                    <li key={place.id} className="bg-floor-room">
                      <button
                        type="button"
                        data-place-row={place.id}
                        aria-haspopup="dialog"
                        onClick={() => setOpen(place.id)}
                        className="flex size-full cursor-pointer items-center gap-3 bg-transparent px-3 py-2 text-start outline-none hover:bg-schedule-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "relative h-8 w-1.5 shrink-0 overflow-hidden rounded-[2px]",
                            state === "free"
                              ? "bg-floor-free-border"
                              : state === "mine"
                                ? "bg-floor-mine"
                                : "bg-floor-taken",
                            state === "closed" && "opacity-50",
                          )}
                        >
                          {state === "partly" && (
                            <span className="absolute inset-x-0 top-0 h-1/2 bg-floor-free-border" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate type-body-compact-01 font-medium text-floor-title">
                            {place.name}
                          </span>
                          <span className="block truncate type-helper-01 text-floor-text">
                            {[kinds.size > 1 ? place.kind : "", shortOf(place)]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </span>
                        {place.seats !== undefined && (
                          <span className="flex items-center gap-1 type-label-01 text-floor-text tabular-nums">
                            <Icon icon={Users} size="sm" />
                            {place.seats}
                            <span className="sr-only"> {words.seatsUnit}</span>
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
      {view === "plan" && (
        <ul
          aria-label={words.key}
          className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 type-label-01 text-floor-text"
        >
          {(["free", "partly", "taken", "mine", "closed"] as const)
            .filter((state) => places.some((place) => get(place.id).state === state))
            .map((state) => (
              <li key={state} className="flex items-center gap-1.5">
                <Swatch state={state} />
                {words[state]}
              </li>
            ))}
        </ul>
      )}
      <Popover open={open !== null} onOpenChange={(on) => !on && setOpen(null)}>
        {chosen && (
          <PopoverContent
            anchor={() => frameOf(chosen.id)}
            finalFocus={() => frameOf(chosen.id) ?? true}
            align="start"
            title={chosen.name}
            description={
              [chosen.kind, chosen.seats ? words.seats(chosen.seats) : ""]
                .filter(Boolean)
                .join(", ") || undefined
            }
          >
            <PlaceDetails
              place={chosen}
              status={get(chosen.id)}
              day={shown.filter(
                (each) =>
                  each.place === chosen.id &&
                  bookingSpan(each).from < dayEnd &&
                  bookingSpan(each).to > dayStart,
              )}
              dayTitle={
                day === today
                  ? words.today
                  : day === addDays(today, 1)
                    ? words.tomorrow
                    : clock.longDay(day)
              }
              times={clock.times}
              bookLabel={bookLabel}
              bookFor={bookFor}
              onBook={
                onBook &&
                ((span, choice) => {
                  setOpen(null);
                  book(chosen, span, choice);
                })
              }
              onCancel={
                onCancel &&
                ((booking) => {
                  setOpen(null);
                  cancel(booking, chosen);
                })
              }
            >
              {renderDetails?.(chosen, get(chosen.id))}
            </PlaceDetails>
          </PopoverContent>
        )}
      </Popover>
    </section>
  );

  function frameOf(id: string): HTMLElement | null {
    const key = CSS.escape(id);
    return document.querySelector<HTMLElement>(`[data-place="${key}"], [data-place-row="${key}"]`);
  }
}

/** The key: the same fills as on the drawing, each with its own shape. */
function Swatch({ state }: { state: PlaceState }): ReactElement {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-[3px] border",
        {
          free: "border-floor-free-border bg-floor-free",
          partly: "border-floor-taken-border bg-floor-free",
          taken: "border-floor-taken-border bg-floor-taken",
          mine: "border-floor-mine bg-floor-mine text-floor-mine-text",
          closed: "border-floor-closed-border border-dashed text-floor-closed-text",
        }[state],
      )}
    >
      {state === "partly" && <span className="absolute inset-y-0 right-0 w-1/2 bg-floor-taken" />}
      {state === "mine" && <Icon icon={CalendarCheck} size="sm" className="size-3" />}
      {state === "closed" && <Icon icon={Prohibit} size="sm" className="size-3" />}
    </span>
  );
}

function PlaceDetails({
  place,
  status,
  day,
  dayTitle,
  times,
  bookLabel,
  bookFor,
  onBook,
  onCancel,
  children,
}: {
  place: FloorPlace;
  status: PlaceStatus;
  day: readonly FloorBooking[];
  dayTitle: string;
  times: (from: number, to: number) => string;
  bookLabel: string;
  bookFor?: { label: string; options: SelectItems };
  onBook?: (span: Span, choice?: string) => void;
  onCancel?: (booking: FloorBooking) => void;
  children?: ReactNode;
}): ReactElement {
  const words = useWords("floorPlan", floorPlanWords);
  const [choice, setChoice] = useState<string | null>(null);
  const { state, free } = status;
  const mine = status.bookings.find(({ booking }) => booking.mine)?.booking;
  const sorted = [...day].sort((a, b) => bookingSpan(a).from - bookingSpan(b).from);
  return (
    <div className="flex flex-col gap-3 type-body-compact-01 text-popover-text">
      {place.closed && <PlaceProblem words={[place.closed]} blocked className="self-start" />}
      {place.note && <span>{place.note}</span>}
      {sorted.length > 0 ? (
        <div>
          <span className="type-label-01 text-floor-text">{dayTitle}</span>
          <ul className="m-0 mt-1 flex list-none flex-col gap-1 p-0">
            {sorted.map((booking) => {
              const { from, to } = bookingSpan(booking);
              return (
                <li key={booking.id} className="flex gap-3">
                  <span className="shrink-0 tabular-nums">{times(from, to)}</span>
                  <span className="min-w-0">
                    <span className="font-medium">{booking.mine ? words.you : booking.title}</span>
                    {booking.note && <span className="block text-floor-text">{booking.note}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        !place.closed && <span>{words.freeAllDay}</span>
      )}
      {children}
      {onBook && free && state !== "closed" && (
        <div className="flex flex-col gap-3">
          {bookFor && (
            <Select
              aria-label={bookFor.label}
              placeholder={words.choose(bookFor.label)}
              value={choice}
              onValueChange={(value) => setChoice(value as string)}
              items={bookFor.options}
            />
          )}
          <Button
            className="self-start"
            disabled={Boolean(bookFor) && !choice}
            onClick={() => onBook(free, choice ?? undefined)}
          >
            {bookLabel} {times(free.from, free.to)}
          </Button>
        </div>
      )}
      {mine && onCancel && (
        <Button variant="secondary" className="self-start" onClick={() => onCancel(mine)}>
          {words.giveBack}
        </Button>
      )}
    </div>
  );
}
