import {
  ArrowCounterClockwise,
  Flag,
  MapPin,
  Pause,
  Play,
  Truck,
  Warning,
} from "@phosphor-icons/react";
import {
  Button,
  Icon,
  type IconComponent,
  SegmentedControl,
  Switch,
  useFormat,
} from "@vera-ui/react";
import {
  cn,
  daysBetween,
  hint,
  MINUTE,
  makeScale,
  prefersReducedMotion,
  RULER,
  readDate,
  TimeRuler,
  toDay,
  useClock,
  useCount,
  useNow,
  useWidth,
  useWords,
  writeLength,
} from "@vera-ui/react/kit";
import { type ReactElement, useEffect, useMemo, useRef, useState } from "react";
import type { LngLat } from "./camera";
import {
  type JourneyPoint,
  type JourneyStop,
  lateBy,
  makeTrack,
  momentAt,
  speedBars,
  type Track,
} from "./journey";
import { type MapHandle, type MapName, MapView } from "./map-view";
import type { MapBase } from "./settings";
import type { MapPlace, MapRoute } from "./types";
import { journeyPlaybackWords, mapWords } from "./words";

export interface JourneyPlaybackProps {
  /** Names the trip, in Title Case: "UTT-6173 to Portland". */
  label: string;
  /** Where it was and when, in the order of time. */
  points: readonly JourneyPoint[];
  /** Where it stopped, in the order of time. */
  stops?: readonly JourneyStop[];
  /** The way it should have gone. Shows as a dotted line. */
  planned?: readonly LngLat[];
  icon?: IconComponent;
  /** Bars above this speed, in km/h, are marked. */
  speedLimit?: number;
  /** Shows the times of this place. @default the person's own */
  timeZone?: string;
  /** Where it starts: a moment on the trip. @default the start */
  defaultTime?: Date | number | string;
  /** Seconds that the whole trip takes at normal speed. @default 40 */
  seconds?: number;
  /** Town names for the plain map. */
  names?: readonly MapName[];
  /** More exact coast lines for the plain map. */
  land?: readonly (readonly (readonly LngLat[])[])[];
  /** Vera's plain world, or streets. */
  base?: MapBase;
  /** Height of the map in pixels. @default 360 */
  height?: number;
  className?: string;
}

const BARS = 52;
const NONE: readonly never[] = [];

/** Plays a trip again: where it went, where it stopped, how fast it was and where it lost time. */
export function JourneyPlayback({
  label,
  points,
  stops = NONE,
  planned,
  icon = Truck,
  speedLimit,
  timeZone,
  defaultTime,
  seconds = 40,
  names,
  land,
  base,
  height = 360,
  className,
}: JourneyPlaybackProps): ReactElement {
  const words = useWords("journeyPlayback", journeyPlaybackWords);
  const shared = useWords("map", mapWords);
  const write = useCount();
  const clock = useClock(timeZone);
  const { units } = useFormat();
  const track = useMemo(() => makeTrack(points), [points]);
  const [at, setAt] = useState(() =>
    defaultTime === undefined
      ? track.from
      : Math.min(track.to, Math.max(track.from, readDate(defaultTime).getTime())),
  );
  const [playing, setPlaying] = useState(false);
  const [pace, setPace] = useState("1");
  const [follow, setFollow] = useState(true);
  const map = useRef<MapHandle>(null);
  const zone = clock.timeZone;
  const miles = units === "imperial";
  const far = (km: number) =>
    miles
      ? shared.miles(write(Math.round(km / 1.609344)))
      : shared.kilometers(write(Math.round(km)));
  const fast = (kmh: number) =>
    miles
      ? shared.milesAnHour(`${Math.round(kmh / 1.609344)}`)
      : shared.kilometersAnHour(`${Math.round(kmh)}`);
  const length = (minutes: number) => writeLength(minutes, clock.words);

  const now = momentAt(track, at);
  const live = useRef({ at, spot: now.at });
  live.current = { at, spot: now.at };
  const rate = ((track.to - track.from) / (seconds * 1000)) * Number(pace);
  useEffect(() => {
    if (!playing) return;
    let before = performance.now();
    let frame = requestAnimationFrame(function step(time) {
      // A tab that was in the background does not jump ahead.
      const next = Math.min(track.to, live.current.at + Math.min(100, time - before) * rate);
      before = time;
      setAt(next);
      if (next >= track.to) setPlaying(false);
      else frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, rate, track]);

  const go = (time: number) => {
    const next = Math.min(track.to, Math.max(track.from, time));
    setAt(next);
    if (follow) map.current?.keep(momentAt(track, next).at);
  };
  // Looks after the vehicle while it plays, and only moves the map when it nears the edge.
  useEffect(() => {
    if (!playing || !follow) return;
    const timer = setInterval(() => map.current?.keep(live.current.spot), 500);
    return () => clearInterval(timer);
  }, [playing, follow]);

  const stopNow = stops.find(
    (stop) =>
      readDate(stop.arrived).getTime() <= at &&
      at < (stop.left === undefined ? track.to + 1 : readDate(stop.left).getTime()),
  );
  const before = stops.filter((stop) => readDate(stop.left ?? stop.arrived).getTime() <= at).at(-1);
  const after = stops.find((stop) => readDate(stop.arrived).getTime() > at);
  const where = stopNow
    ? words.at(stopNow.title)
    : before && after
      ? words.between(before.title, after.title)
      : after
        ? words.onTheWayTo(after.title)
        : words.onTheWay;

  const drive = useMemo(() => {
    const stood = stops.reduce(
      (sum, stop) =>
        sum +
        (stop.left === undefined
          ? 0
          : readDate(stop.left).getTime() - readDate(stop.arrived).getTime()),
      0,
    );
    return {
      km: track.far.at(-1) ?? 0,
      driven: (track.to - track.from - stood) / MINUTE,
      stood: stood / MINUTE,
    };
  }, [stops, track]);

  const places: MapPlace[] = [
    ...stops.map((stop): MapPlace => {
      const late = lateBy(stop);
      return {
        id: stop.id,
        title: stop.title,
        at: stop.at,
        icon: stop.left === undefined ? Flag : MapPin,
        ...(late >= 5 ? { tone: "warning", status: words.lateStatus(length(late)) } : {}),
      };
    }),
    {
      id: "vera-journey",
      title: label,
      at: now.at,
      icon,
      moving: true,
      unnamed: true,
      heading: now.heading,
      status: clock.time(at),
    },
  ];
  const done = useMemo(() => track.spots.slice(0, now.index + 1), [track, now.index]);
  const ahead = useMemo(() => track.spots.slice(now.index), [track, now.index]);
  const routes: MapRoute[] = [
    ...(planned
      ? [
          {
            id: "planned",
            points: planned,
            label: words.planned,
            state: "planned" as const,
            tone: "neutral" as const,
          },
        ]
      : []),
    { id: "ahead", points: ahead, label: words.ahead, state: "ahead" as const },
    { id: "done", points: done, label: words.driven },
    // Only the last piece grows with every picture, so the long line is not worked out again.
    { id: "tip", points: [track.spots[now.index] ?? now.at, now.at], label: "" },
  ];

  // Every time takes the room of the longest one, so the names of the stops line up.
  const longest = Math.max(
    0,
    ...stops.map((stop) => clock.time(readDate(stop.arrived).getTime()).length),
  );
  const ended = at >= track.to;
  return (
    <section
      aria-label={label}
      className={cn(
        "@container overflow-hidden rounded-journey border border-journey-border bg-journey-background",
        className,
      )}
    >
      <MapView
        ref={map}
        label={shared.onTheMap(label)}
        places={places}
        routes={routes}
        names={names}
        land={land}
        base={base}
        group={false}
        card={false}
        fullScreen={false}
        selected={null}
        onSelect={(id) => {
          const stop = stops.find((each) => each.id === id);
          if (stop) go(readDate(stop.arrived).getTime());
        }}
        height={height}
        className="rounded-none border-0 border-journey-border border-b"
      />
      <div className="flex flex-col gap-3 p-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            iconOnly
            aria-label={ended ? words.playAgain : playing ? words.pause : words.play}
            startIcon={
              <Icon icon={ended ? ArrowCounterClockwise : playing ? Pause : Play} weight="fill" />
            }
            onClick={() => {
              if (ended) setAt(track.from);
              // With less motion the trip goes from stop to stop instead.
              if (!playing && prefersReducedMotion() && after)
                return go(readDate(after.arrived).getTime());
              setPlaying(!playing);
            }}
            {...hint(ended ? words.playAgain : playing ? words.pause : words.play)}
          />
          <div className="flex min-w-0 grow flex-col">
            <span className="flex items-baseline gap-2">
              <span className="type-heading-02 text-journey-title tabular-nums">
                {clock.time(at)}
              </span>
              <span className="type-body-01 text-journey-text tabular-nums">
                {stopNow ? words.standing : fast(now.speed)}
              </span>
              <span className="type-body-01 text-journey-text tabular-nums">{far(now.km)}</span>
            </span>
            <span className="truncate type-body-01 text-journey-title">{where}</span>
          </div>
          <Switch size="sm" checked={follow} onCheckedChange={setFollow} label={words.follow} />
          <SegmentedControl
            aria-label={words.pace}
            size="sm"
            options={[
              { value: "0.5", label: words.slow },
              { value: "1", label: words.normal },
              { value: "3", label: words.fast },
            ]}
            value={pace}
            onValueChange={setPace}
          />
        </div>
        <Strip
          track={track}
          stops={stops}
          at={at}
          onTime={go}
          timeZone={zone}
          speedLimit={speedLimit}
          spoken={`${where}, ${stopNow ? words.standingInside : fast(now.speed)}`}
          fast={fast}
        />
        <ol
          aria-label={words.stops}
          className="m-0 grid list-none grid-cols-1 gap-x-6 p-0 @xl:grid-cols-2"
        >
          {stops.map((stop) => {
            const late = lateBy(stop);
            const arrived = readDate(stop.arrived).getTime();
            const here = stopNow?.id === stop.id;
            return (
              <li key={stop.id} className="border-journey-border border-t">
                <button
                  type="button"
                  aria-current={here ? "step" : undefined}
                  onClick={() => go(arrived)}
                  className={cn(
                    "-mx-1.5 flex w-[calc(100%+0.75rem)] cursor-pointer items-start gap-2 rounded-[4px] bg-transparent px-1.5 py-2 text-start outline-none transition-colors duration-fast-01 hover:bg-layer-01-hover focus-visible:outline-2 focus-visible:outline-map-ring",
                    here && "bg-layer-01-selected",
                  )}
                >
                  <span
                    className="shrink-0 whitespace-nowrap type-body-01 font-medium text-journey-title tabular-nums"
                    style={{ minWidth: `${longest}ch` }}
                  >
                    {clock.time(arrived)}
                  </span>
                  <span className="flex min-w-0 grow flex-col">
                    <span className="type-body-01 text-journey-title">{stop.title}</span>
                    <span className="type-label-01 text-journey-text">
                      {[
                        stop.left !== undefined &&
                          words.stood(length((readDate(stop.left).getTime() - arrived) / MINUTE)),
                        stop.note,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </span>
                  {stop.planned !== undefined && (
                    <span
                      className={cn(
                        "flex shrink-0 items-center gap-1 type-label-01",
                        late >= 5 ? "text-journey-late-text" : "text-journey-text",
                      )}
                    >
                      {late >= 5 && (
                        <Icon
                          icon={Warning}
                          size="sm"
                          weight="fill"
                          className="text-journey-late"
                        />
                      )}
                      {late >= 1
                        ? words.late(length(late))
                        : late <= -1
                          ? words.early(length(-late))
                          : words.onTime}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="type-label-01 text-journey-text">
          {words.summary(
            far(drive.km),
            length(drive.driven),
            length(drive.stood),
            clock.zone(track.from),
          )}
        </p>
      </div>
    </section>
  );
}

/** The whole trip on Vera's ruler: speed as bars, stops as gaps between them, and a flag to pull. */
function Strip({
  track,
  stops,
  at,
  onTime,
  timeZone,
  speedLimit,
  spoken,
  fast,
}: {
  track: Track;
  stops: readonly JourneyStop[];
  at: number;
  onTime: (at: number) => void;
  timeZone?: string;
  speedLimit?: number;
  spoken: string;
  fast: (kmh: number) => string;
}): ReactElement {
  const words = useWords("journeyPlayback", journeyPlaybackWords);
  const [frame, width] = useWidth<HTMLDivElement>();
  const clock = useClock(timeZone);
  const today = toDay(useNow(), timeZone);
  const scale = useMemo(() => {
    const day = toDay(track.from, timeZone);
    const days = daysBetween(day, toDay(track.to, timeZone)) + 1;
    const hourOf = (time: number) => {
      const [h = 0, m = 0] = new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone,
      })
        .format(time)
        .split(":")
        .map(Number);
      return h + m / 60;
    };
    const hours: [number, number] =
      days === 1
        ? [Math.floor(hourOf(track.from)), Math.min(24, Math.ceil(hourOf(track.to) + 0.01))]
        : [0, 24];
    return makeScale({ from: day, days, hours, width: Math.max(1, width), timeZone });
  }, [track, width, timeZone]);
  const bars = useMemo(
    () => speedBars(track, scale.from, scale.to, Math.max(12, Math.floor(width / 7))),
    [track, scale, width],
  );
  const top = Math.max(speedLimit ?? 0, ...bars.map((bar) => bar.speed)) * 1.1 || 1;
  const x = scale.x(at);
  const left = scale.x(track.from);
  const right = scale.x(track.to);
  const over = speedLimit !== undefined && bars.some((bar) => bar.speed > speedLimit + 1);
  return (
    <div>
      <div
        ref={frame}
        className="relative overflow-hidden rounded-[4px] border border-journey-border has-focus-visible:outline-2 has-focus-visible:outline-map-ring has-focus-visible:outline-offset-1"
        style={{ height: RULER + BARS + 18 }}
      >
        {width > 0 && (
          <>
            <TimeRuler
              scale={scale}
              clock={clock}
              today={today}
              now={-1}
              flag={{ x: Math.max(24, Math.min(width - 24, x)), words: clock.time(at) }}
            />
            <div aria-hidden className="absolute inset-x-0" style={{ top: RULER, height: BARS }}>
              {bars.map((bar) => {
                if (bar.speed < 0.5) return null;
                const start = scale.x(bar.from);
                const tooFast = speedLimit !== undefined && bar.speed > speedLimit + 1;
                return (
                  <span
                    key={bar.from}
                    className={cn(
                      "absolute bottom-0 rounded-t-[1px]",
                      tooFast
                        ? "bg-journey-late"
                        : bar.from < at
                          ? "bg-journey-speed-done"
                          : "bg-journey-speed-ahead",
                    )}
                    style={{
                      left: start + 0.5,
                      width: Math.max(1, scale.x(bar.to) - start - 1),
                      height: Math.max(2, (bar.speed / top) * (BARS - 6)),
                    }}
                  />
                );
              })}
              {speedLimit !== undefined && (
                <span
                  className="absolute inset-x-0 border-journey-stop border-t border-dashed"
                  style={{ bottom: (speedLimit / top) * (BARS - 6) }}
                />
              )}
            </div>
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-[18px] border-journey-border border-t"
            >
              {stops.map((stop) => {
                const from = scale.x(readDate(stop.arrived).getTime());
                const to =
                  stop.left === undefined ? from + 3 : scale.x(readDate(stop.left).getTime());
                const plan =
                  stop.planned === undefined ? from : scale.x(readDate(stop.planned).getTime());
                const late = lateBy(stop) >= 5;
                return (
                  <span key={stop.id}>
                    {late && (
                      <span
                        className="absolute top-[8px] h-px bg-journey-late"
                        style={{ left: plan, width: Math.max(1, from - plan) }}
                      />
                    )}
                    {late && (
                      <span
                        className="absolute top-[4px] h-[9px] w-px bg-journey-late"
                        style={{ left: plan }}
                      />
                    )}
                    <span
                      className={cn(
                        "absolute top-[4px] h-[9px] rounded-[2px]",
                        late ? "bg-journey-late" : "bg-journey-stop",
                      )}
                      style={{ left: from, width: Math.max(3, to - from) }}
                    />
                  </span>
                );
              })}
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-0 w-0.5 -translate-x-1/2 bg-journey-done"
              style={{ left: x, top: RULER }}
            />
          </>
        )}
        <input
          type="range"
          aria-label={words.time}
          aria-valuetext={`${clock.time(at)}, ${spoken}`}
          min={Math.round(track.from / MINUTE)}
          max={Math.round(track.to / MINUTE)}
          step={1}
          value={Math.round(at / MINUTE)}
          onChange={(event) => onTime(Number(event.target.value) * MINUTE)}
          className="absolute inset-y-0 m-0 h-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:h-16 [&::-moz-range-thumb]:w-px [&::-webkit-slider-thumb]:h-16 [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
          style={{ left, width: Math.max(1, right - left) }}
        />
      </div>
      <p aria-hidden className="mt-1 flex flex-wrap gap-x-4 type-label-01 text-journey-text">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-1.5 bg-journey-speed" />
          {words.speed}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-[2px] bg-journey-stop" />
          {words.stop}
        </span>
        {stops.some((stop) => lateBy(stop) >= 5) && (
          <span className="flex items-center gap-1.5">
            <span className="flex items-center">
              <span className="h-2 w-px bg-journey-late" />
              <span className="h-px w-2 bg-journey-late" />
              <span className="h-2 w-2.5 rounded-[2px] bg-journey-late" />
            </span>
            {words.lateArrival}
          </span>
        )}
        {speedLimit !== undefined && (
          <span className="flex items-center gap-1.5">
            <span className="w-3 border-journey-stop border-t border-dashed" />
            {words.limit(fast(speedLimit))}
          </span>
        )}
        {over && (
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-1.5 bg-journey-late" />
            {words.overTheLimit}
          </span>
        )}
      </p>
    </div>
  );
}
