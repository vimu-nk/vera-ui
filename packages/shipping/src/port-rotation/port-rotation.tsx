import { cn, type DateValue, formatExact } from "@vera-ui/react";
import {
  Drawing,
  type DrawnChartProps,
  type DrawnMark,
  drawnModel,
  readDate,
  resolveLocale,
  timeTicks,
  useDrawn,
  useNow,
  useWidth,
  utcOffset,
} from "@vera-ui/react/chart-kit";
import { useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import {
  momentOf as at,
  type CallTime,
  type PortCall,
  type ReadCall,
  readCalls,
  wayMade,
} from "../lib/calls";
import { CallChip, CallNode, VesselMark } from "../lib/track";
import { listed, roughly } from "../lib/write";
import { portRotationWords, shippingWords } from "../words";

export interface PortRotationProps extends Omit<DrawnChartProps, "format"> {
  /** In the order of the plan. */
  calls: readonly PortCall[];
  /** `stops` is a line of ports; `time` puts the plan and what happened on one clock. @default "stops" */
  view?: "stops" | "time";
  /** The moment shown as now. @default the current time */
  now?: DateValue;
  /** Hours that still count as on time, early or late. @default 2 */
  onTimeWithin?: number;
  /** From how many hours a delay is serious. @default 24 */
  lateFrom?: number;
  onSelect?: (call: PortCall) => void;
}

/** The calls of a voyage in order, planned against actual: delays, skipped ports and what is next. */
export function PortRotation({
  label,
  calls,
  view = "stops",
  now: given,
  onTimeWithin = 2,
  lateFrom = 24,
  onSelect,
  className,
}: PortRotationProps): ReactElement {
  const words = useWords("portRotation", portRotationWords);
  const common = useWords("shipping", shippingWords);
  const clock = useNow();
  const now = given === undefined ? clock : readDate(given).getTime();
  const [box, measured] = useWidth<HTMLDivElement>();
  const read = readCalls(calls, { onTimeWithin, lateFrom }, common);
  type Stop = ReadCall;

  const { model, scope, settings } = useDrawn((s) => {
    const locale = resolveLocale(s.locale);
    const here = read.find((stop) => stop.state === "here");
    const next = read.find((stop) => stop.state === "next");
    const skipped = read.filter((stop) => stop.state === "skipped");
    const spoken = (stop: Stop) =>
      stop.onTime
        ? words.onTime
        : (stop.late > 0 ? words.late : words.early)(roughly(stop.late, common));
    const name = (stop: Stop) => stop.call.name ?? stop.call.code;
    // Every moment is read on the clock of its own port, in the table and the download too.
    const written = (time: (stop: Stop) => number) => (value: number) =>
      formatExact(
        value,
        locale,
        read.find((stop) => time(stop) === value)?.call.timeZone ?? s.timeZone,
      );
    return drawnModel(
      {
        label,
        xLabel: words.port,
        series: [
          {
            key: "plan",
            name: words.plannedArrival,
            text: true,
            write: written((stop) => at(stop.call.arrive.planned)),
          },
          { key: "arrive", name: words.arrival, text: true, write: written((stop) => stop.arrive) },
          {
            key: "depart",
            name: words.departure,
            text: true,
            write: written((stop) => stop.depart),
          },
          {
            key: "late",
            name: words.againstThePlan,
            text: true,
            write: (value) => read[value]?.words ?? "",
          },
        ],
        rows: read.map((stop, i) => ({
          id: stop.id,
          label: name(stop),
          values: {
            plan: at(stop.call.arrive.planned),
            arrive: stop.state === "skipped" ? null : stop.arrive,
            depart: stop.state === "skipped" ? null : stop.depart,
            late: i,
          },
        })),
        takeaway: [
          here && words.inPort(name(here), spoken(here)),
          next &&
            words.next(name(next), spoken(next), roughly(Math.max(0, next.arrive - now), common)),
          skipped.length > 0 && words.areSkipped(listed(skipped.map(name), common), skipped.length),
        ]
          .filter(Boolean)
          .join(" "),
      },
      s,
    );
  });
  const locale = resolveLocale(settings.locale);
  const local = (stop: Stop, ms: number, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, {
      ...options,
      timeZone: stop.call.timeZone ?? settings.timeZone,
    }).format(ms);
  const day = (stop: Stop, ms: number) => local(stop, ms, { day: "numeric", month: "short" });
  const hour = (stop: Stop, ms: number) => local(stop, ms, { hour: "numeric", minute: "2-digit" });
  const exact = (stop: Stop, ms: number) =>
    `${day(stop, ms)}, ${hour(stop, ms)} (${utcOffset(ms, stop.call.timeZone ?? settings.timeZone)})`;
  const said = (time: CallTime) =>
    time.actual !== undefined
      ? common.arrived
      : time.expected !== undefined
        ? common.expected
        : common.planned;

  const tell = (stop: Stop): DrawnMark => ({
    id: stop.id,
    title: [stop.call.name ?? stop.call.code, stop.call.terminal].filter(Boolean).join(", "),
    rows:
      stop.state === "skipped"
        ? [{ key: "plan", name: common.planned, value: exact(stop, at(stop.call.arrive.planned)) }]
        : [
            { key: "plan", name: common.planned, value: exact(stop, at(stop.call.arrive.planned)) },
            { key: "arrive", name: said(stop.call.arrive), value: exact(stop, stop.arrive) },
            {
              key: "depart",
              name: stop.call.depart.actual === undefined ? common.leaves : common.left,
              value: exact(stop, stop.depart),
            },
          ],
    footer: [stop.words, stop.call.reason].filter(Boolean).join(". "),
  });

  const width = measured || 800;
  const across = view === "stops" && width / calls.length >= 104;
  const { made: sailed, sailing } = wayMade(read, now);

  const chip = (stop: Stop) => (
    <CallChip tone={stop.state === "skipped" ? "skipped" : stop.tone}>{stop.words}</CallChip>
  );
  const node = (stop: Stop) => (
    <CallNode
      state={stop.state}
      className={stop.state === "done" ? undefined : "bg-(--vera-plot-surface)"}
    />
  );
  const dates = (stop: Stop) => {
    const plan = at(stop.call.arrive.planned);
    const moved = !stop.onTime && stop.state !== "skipped";
    return (
      <>
        <span
          className={cn(
            "type-label-01 whitespace-nowrap tabular-nums",
            stop.state === "skipped" ? "text-plot-note line-through" : "text-plot-series-text",
          )}
        >
          {day(stop, stop.state === "skipped" ? plan : stop.arrive)},{" "}
          {hour(stop, stop.state === "skipped" ? plan : stop.arrive)}
        </span>
        {moved && (
          <span className="type-helper-01 whitespace-nowrap text-plot-note tabular-nums">
            {common.plan(`${day(stop, plan)}, ${hour(stop, plan)}`)}
          </span>
        )}
      </>
    );
  };
  const names = (stop: Stop) => (
    <span
      className={cn(
        "max-w-full min-w-0 break-words type-body-compact-01 font-semibold",
        stop.state === "skipped" ? "text-plot-note line-through" : "text-plot-series-text",
      )}
    >
      {stop.call.name ?? stop.call.code}
    </span>
  );
  /** The way to the next port: solid once sailed, with the vessel on the leg she is sailing. */
  const leg = (stop: Stop, flat: boolean) => {
    const share = Math.max(0, Math.min(1, sailed - Number(stop.id)));
    const sails = sailing && share > 0 && share < 1;
    return (
      <span
        className={cn(
          "absolute bg-meter-track",
          flat
            ? "top-1/2 left-1/2 h-1 w-full -translate-y-1/2"
            : "top-3 left-3 h-full w-1 -translate-x-1/2",
        )}
      >
        <span
          style={flat ? { width: `${share * 100}%` } : { height: `${share * 100}%` }}
          className={cn(
            "absolute top-0 left-0 bg-chart-categorical-01",
            flat ? "h-full" : "w-full",
          )}
        />
        {sails && (
          <VesselMark
            down={!flat}
            className="stroke-(--vera-plot-surface)"
            style={flat ? { left: `${share * 100}%` } : { top: `${share * 100}%` }}
          />
        )}
      </span>
    );
  };

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      marks={read.map(tell)}
      onSelect={onSelect && ((id) => onSelect(calls[Number(id)] as PortCall))}
      footer={
        view === "time" ? (
          <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 type-helper-01 text-plot-note">
            {(
              [
                ["h-1.5 rounded-full bg-plot-axis", words.planBar],
                ["h-3 rounded-drawing bg-interactive", words.realBar],
                ["border-t-2 border-dotted border-plot-axis", words.wayLine],
              ] as const
            ).map(([look, name]) => (
              <li key={name} className="flex items-center gap-1.5">
                <span aria-hidden="true" className={cn("w-5 shrink-0", look)} />
                {name}
              </li>
            ))}
          </ul>
        ) : (
          calls.some((call) => call.timeZone) && (
            <p className="type-helper-01 text-plot-note">{words.localTimes}</p>
          )
        )
      }
    >
      {(active) => (
        <div ref={box} aria-hidden="true">
          {view === "time" ? (
            <Clock
              stops={read}
              now={now}
              active={active}
              zone={settings.timeZone}
              locale={locale}
              width={width}
              chip={chip}
              planned={(stop) => [at(stop.call.arrive.planned), at(stop.call.depart.planned)]}
            />
          ) : across ? (
            <div className="flex">
              {read.map((stop, i) => (
                <div
                  key={stop.id}
                  data-mark={stop.id}
                  className={cn(
                    "relative flex min-w-0 flex-1 flex-col items-center gap-2 rounded-plot px-1.5 py-2 text-center transition-colors duration-fast-02",
                    active === stop.id && "bg-plot-band",
                  )}
                >
                  {/* Names share a foot, so the line below stays level. */}
                  <span className="flex min-h-10 max-w-full flex-col items-center justify-end">
                    {names(stop)}
                  </span>
                  <span className="relative -mx-1.5 flex h-7 items-center justify-center self-stretch">
                    {i < read.length - 1 && leg(stop, true)}
                    {node(stop)}
                  </span>
                  <span className="flex flex-col items-center gap-0.5">
                    {dates(stop)}
                    {chip(stop)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col">
              {read.map((stop, i) => (
                <div
                  key={stop.id}
                  data-mark={stop.id}
                  className={cn(
                    "flex gap-3 rounded-plot pe-2",
                    active === stop.id && "bg-plot-band",
                  )}
                >
                  <span className="relative flex w-7 shrink-0 justify-center">
                    {i < read.length - 1 && (
                      <span className="absolute inset-y-0 left-0.5">{leg(stop, false)}</span>
                    )}
                    {node(stop)}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5 pb-5">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      {names(stop)}
                      {chip(stop)}
                    </span>
                    <span className="flex flex-wrap items-baseline gap-x-3">{dates(stop)}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Drawing>
  );
}

/** The plan and what happened on one clock: a row for each port, a delay as the gap between them. */
function Clock({
  stops,
  now,
  active,
  zone,
  locale,
  width,
  planned,
  chip,
}: {
  stops: readonly ReadCall[];
  now: number;
  active: string | null;
  zone: string | undefined;
  locale: string;
  width: number;
  planned: (stop: ReadCall) => [number, number];
  chip: (stop: ReadCall) => ReactElement;
}): ReactElement {
  const common = useWords("shipping", shippingWords);
  const ends = stops.flatMap((stop) =>
    stop.state === "skipped" ? planned(stop) : [...planned(stop), stop.arrive, stop.depart],
  );
  const low = Math.min(...ends, now);
  const high = Math.max(...ends, now);
  const edge = (high - low) * 0.02;
  const from = low - edge;
  const long = high - low + edge * 2;
  const x = (ms: number) => `${((ms - from) / long) * 100}%`;
  const narrow = width < 560;
  const ticks = timeTicks(low, high, narrow ? 3 : 8, "day", zone);
  const write = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: zone });
  return (
    <div
      className="grid gap-x-3"
      style={{ gridTemplateColumns: narrow ? "auto minmax(0,1fr)" : "auto minmax(0,1fr) auto" }}
    >
      <span />
      <span className="relative h-6 font-condensed type-label-condensed-01 text-plot-tick tabular-nums">
        {/* The flag that says Now needs its place. */}
        {ticks
          .filter((ms) => Math.abs(ms - now) / long > (narrow ? 0.14 : 0.04))
          .map((ms) => (
            <span
              key={ms}
              style={{ left: x(ms) }}
              className="absolute top-1 -translate-x-1/2 whitespace-nowrap"
            >
              {write.format(ms)}
            </span>
          ))}
      </span>
      {!narrow && <span />}
      {stops.map((stop, i) => {
        const [a, b] = planned(stop);
        const gone = stop.state === "skipped";
        const real = stop.state === "done" || stop.state === "here";
        const after = stops.slice(i + 1).find((each) => each.state !== "skipped");
        const paint =
          stop.tone === "good"
            ? "var(--vera-color-interactive)"
            : stop.tone === "warn"
              ? "var(--vera-color-support-warning-icon)"
              : "var(--vera-color-support-danger-icon)";
        return (
          <div key={stop.id} className="contents">
            <span className="flex h-11 min-w-0 flex-col justify-center">
              <span
                className={cn(
                  "truncate type-label-01",
                  gone ? "text-plot-note line-through" : "text-plot-series-text",
                  active === stop.id && "font-semibold",
                )}
              >
                {stop.call.name ?? stop.call.code}
              </span>
              {narrow && chip(stop)}
            </span>
            <span
              data-mark={stop.id}
              className={cn(
                "relative border-t border-plot-grid transition-colors duration-fast-02",
                active === stop.id && "bg-plot-band",
              )}
            >
              {ticks.map((ms) => (
                <span
                  key={ms}
                  style={{ left: x(ms) }}
                  className="absolute inset-y-0 w-px bg-plot-grid"
                />
              ))}
              {/* The voyage to the next port, down its edge. */}
              {!gone && after && (
                <span
                  style={{
                    left: x(stop.depart),
                    width: `${((after.arrive - stop.depart) / long) * 100}%`,
                  }}
                  className="absolute bottom-3.5 border-t-2 border-dotted border-plot-axis"
                />
              )}
              <span
                style={{ left: x(a), width: `${((b - a) / long) * 100}%` }}
                className={cn(
                  "absolute top-2 h-1.5 min-w-1 rounded-full",
                  gone ? "border border-dashed border-plot-axis" : "bg-plot-axis",
                )}
              />
              {!gone && (
                <span
                  style={{
                    left: x(stop.arrive),
                    width: `${((stop.depart - stop.arrive) / long) * 100}%`,
                    borderColor: paint,
                    backgroundColor: real
                      ? paint
                      : `color-mix(in oklab, ${paint} 26%, var(--vera-plot-surface))`,
                  }}
                  className="absolute bottom-2 h-3.5 min-w-1.5 rounded-drawing border-[1.5px]"
                />
              )}
              <span
                style={{ left: x(now) }}
                className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-drawing-pin-background"
              />
              {i === 0 && (
                <span
                  style={{ left: x(now) }}
                  className="absolute -top-6 z-1 -translate-x-1/2 rounded-[2px] bg-drawing-pin-background px-1 font-condensed type-label-condensed-01 text-drawing-pin-text"
                >
                  {common.now}
                </span>
              )}
            </span>
            {!narrow && <span className="flex items-center">{chip(stop)}</span>}
          </div>
        );
      })}
    </div>
  );
}
