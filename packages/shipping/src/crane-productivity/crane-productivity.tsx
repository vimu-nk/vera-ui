import { Warning } from "@phosphor-icons/react";
import { cn, type DateValue, formatExact, Icon } from "@vera-ui/react";
import {
  Drawing,
  type DrawnChartProps,
  drawnModel,
  readDate,
  resolveLocale,
  timeTicks,
  useDrawn,
  useNow,
  useWidth,
  writers,
} from "@vera-ui/react/chart-kit";
import { useWords, withNode } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { lasting } from "../lib/write";
import { craneProductivityWords, shippingWords } from "../words";

export interface QuayCrane {
  /** "QC 04" */
  name: string;
  /** Moves done, and all the moves it has on this vessel. */
  done: number;
  /** All the moves that it has on this vessel. */
  total: number;
  /** Moves an hour so far. */
  rate: number;
  /** It stands still: "Spreader fault". */
  stopped?: string;
}

export interface CraneProductivityProps extends Omit<DrawnChartProps, "format"> {
  /** The cranes on this vessel. */
  cranes: readonly QuayCrane[];
  /** The moves an hour that were planned for each crane. */
  target: number;
  /** When the work began. */
  started: DateValue;
  /** When the vessel was planned to be ready. */
  plannedFinish: DateValue;
  /** The moment shown as now. @default the current time */
  now?: DateValue;
  onSelect?: (crane: QuayCrane) => void;
}

const HOUR = 3_600_000;

/**
 * Moves an hour for each quay crane against the plan, and when each one will finish. The vessel is
 * only ready when the last crane is, so that one is marked.
 */
export function CraneProductivity({
  label,
  cranes,
  target,
  started,
  plannedFinish,
  now: given,
  onSelect,
  className,
}: CraneProductivityProps): ReactElement {
  const words = useWords("craneProductivity", craneProductivityWords);
  const common = useWords("shipping", shippingWords);
  const clock = useNow();
  const now = given === undefined ? clock : readDate(given).getTime();
  const [box, measured] = useWidth<HTMLDivElement>();
  const start = readDate(started).getTime();
  const plan = readDate(plannedFinish).getTime();
  const read = cranes.map((crane, i) => {
    const left = Math.max(0, crane.total - crane.done);
    const finish = left === 0 ? now : crane.rate > 0 ? now + (left / crane.rate) * HOUR : null;
    return { id: String(i), crane, left, finish, behind: crane.rate < target * 0.95 };
  });
  const long = read.reduce<(typeof read)[number] | undefined>(
    (a, b) => (!a || (b.finish ?? 0) > (a.finish ?? 0) ? b : a),
    undefined,
  );
  const finish = long?.finish ?? null;
  const late = finish === null ? 0 : finish - plan;

  const { model, scope, settings } = useDrawn((s) => {
    const { full } = writers({ decimals: 1 }, s);
    const locale = resolveLocale(s.locale);
    const mean = read.length
      ? cranes.reduce((sum, crane) => sum + crane.rate, 0) / cranes.length
      : 0;
    const when = (value: number) => formatExact(value, locale, s.timeZone);
    const time = new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
      timeZone: s.timeZone,
    });
    return drawnModel(
      {
        label,
        xLabel: words.crane,
        series: [
          { key: "rate", name: words.rate },
          { key: "done", name: words.done },
          { key: "total", name: words.total },
          { key: "finish", name: words.finishes, text: true, write: when },
        ],
        rows: read.map((each) => ({
          id: each.id,
          label: each.crane.name,
          values: {
            rate: each.crane.rate,
            done: each.crane.done,
            total: each.crane.total,
            finish: each.finish,
          },
        })),
        takeaway:
          finish === null
            ? null
            : [
                Math.abs(late) < 5 * 60_000
                  ? words.readyAsPlanned(time.format(finish))
                  : (late > 0 ? words.readyLater : words.readyEarlier)(
                      time.format(finish),
                      lasting(late, common),
                    ),
                long && words.finishesLast(long.crane.name),
                words.average(full(mean)),
              ]
                .filter(Boolean)
                .join(" "),
      },
      s,
    );
  });
  const { full } = writers({ decimals: 0 }, settings);
  const one = writers({ decimals: 1 }, settings).full;
  const locale = resolveLocale(settings.locale);
  const zone = settings.timeZone;
  const clockOf = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: zone,
  });
  const width = measured || 800;
  const narrow = width < 620;
  const top = Math.max(target, ...cranes.map((crane) => crane.rate)) * 1.08;
  const ends = [plan, now, ...read.map((each) => each.finish ?? now)];
  const from = start;
  const to = Math.max(...ends) + (Math.max(...ends) - start) * 0.03;
  const x = (ms: number) => ((ms - from) / (to - from)) * 100;
  const ticks = timeTicks(from, to, narrow ? 4 : 7, "time", zone);

  const rateBar = (each: (typeof read)[number]) => (
    <span className="flex items-center gap-2">
      <span className="relative h-5 flex-1">
        <span className="absolute inset-0 rounded-drawing bg-meter-track/60" />
        <span
          style={{ width: `${(each.crane.rate / top) * 100}%` }}
          className={cn(
            "absolute inset-y-0 left-0 rounded-drawing transition-[width]",
            each.crane.stopped
              ? "bg-plot-axis"
              : each.behind
                ? "bg-meter-fill-warning"
                : "bg-chart-categorical-01",
          )}
        />
        <span
          style={{ left: `${(target / top) * 100}%` }}
          className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-drawing-pin-background outline-1 outline-(--vera-plot-surface)"
        />
      </span>
      <span className="w-9 text-end type-label-01 font-semibold text-plot-series-text tabular-nums">
        {one(each.crane.rate)}
      </span>
    </span>
  );
  const timeBar = (each: (typeof read)[number]) => {
    const end = each.finish ?? now;
    const last = each === long;
    return (
      <span className="relative block h-5">
        <span
          style={{ left: `${x(start)}%`, width: `${x(Math.min(now, end)) - x(start)}%` }}
          className="absolute inset-y-0 rounded-s-drawing bg-chart-categorical-01"
        />
        {each.finish !== null && each.left > 0 && (
          <span
            style={{ left: `${x(now)}%`, width: `${x(end) - x(now)}%` }}
            className={cn(
              "absolute inset-y-0 rounded-e-drawing border-y border-e",
              end > plan
                ? "border-drawing-bad bg-drawing-bad/25"
                : "border-chart-categorical-01 bg-chart-categorical-01/25",
            )}
          />
        )}
        {each.finish !== null && (
          <span
            style={
              x(end) > 78
                ? { right: `${100 - x(end)}%`, paddingInlineEnd: 6 }
                : { left: `${x(end)}%`, paddingInlineStart: 6 }
            }
            className={cn(
              "absolute inset-y-0 z-2 flex items-center type-label-01 whitespace-nowrap text-plot-series-text tabular-nums",
              // Beside the bar its ground hides the line of the plan.
              x(end) <= 78 && "bg-(--vera-plot-surface) pe-1",
              last && "font-semibold",
            )}
          >
            {last ? words.last(clockOf.format(end)) : clockOf.format(end)}
          </span>
        )}
      </span>
    );
  };
  const heading = "type-helper-01 text-plot-tick";
  const nameOf = (each: (typeof read)[number]) => (
    <span className="flex min-w-0 flex-col justify-center">
      <span className="type-label-01 font-semibold whitespace-nowrap text-plot-series-text">
        {each.crane.name}
      </span>
      <span className="type-helper-01 whitespace-nowrap text-plot-note tabular-nums">
        {each.crane.stopped ? (
          <span className="flex items-center gap-1 text-meter-text-danger">
            <Icon icon={Warning} size={12} weight="fill" />
            {each.crane.stopped}
          </span>
        ) : (
          common.of(full(each.crane.done), full(each.crane.total))
        )}
      </span>
    </span>
  );
  /** Now and the planned end, across all the rows. */
  const guides = (
    <>
      {ticks.map((ms) => (
        <span
          key={ms}
          style={{ left: `${x(ms)}%` }}
          className="absolute inset-y-0 w-px bg-plot-grid"
        />
      ))}
    </>
  );
  const planLine = (
    <span
      style={{ left: `${x(plan)}%` }}
      className="pointer-events-none absolute inset-y-0 z-1 border-s-[1.5px] border-dashed border-plot-reference"
    />
  );
  const scale = (
    <span className="relative block h-6 font-condensed type-label-condensed-01 text-plot-tick tabular-nums">
      {ticks.map((ms) => (
        <span
          key={ms}
          style={{ left: `${x(ms)}%` }}
          className={cn(
            "absolute top-1 whitespace-nowrap",
            x(ms) < 3 ? "" : x(ms) > 97 ? "-translate-x-full" : "-translate-x-1/2",
          )}
        >
          {clockOf.format(ms)}
        </span>
      ))}
    </span>
  );
  const planName = (
    <span className="relative block h-5">
      <span
        style={{ left: `${x(plan)}%` }}
        className={cn(
          "absolute type-label-01 whitespace-nowrap text-plot-reference-text",
          x(plan) > 80 ? "-translate-x-full" : "-translate-x-1/2",
        )}
      >
        {common.plan(clockOf.format(plan))}
      </span>
    </span>
  );

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      onSelect={onSelect && ((id) => onSelect(cranes[Number(id)] as QuayCrane))}
      marks={read.map((each) => ({
        id: each.id,
        title: each.crane.name,
        rows: [
          {
            key: "rate",
            name: words.rate,
            value: words.rateAndPlan(one(each.crane.rate), full(target)),
          },
          {
            key: "done",
            name: words.done,
            value: common.of(full(each.crane.done), full(each.crane.total)),
          },
          {
            key: "finish",
            name: each.left === 0 ? words.finished : words.finishes,
            value: each.finish === null ? null : clockOf.format(each.finish),
          },
        ],
        footer: each.crane.stopped
          ? words.stopped(each.crane.stopped)
          : each === long
            ? words.decides
            : undefined,
      }))}
    >
      {(active) => (
        <div ref={box} aria-hidden="true">
          {narrow ? (
            <div className="flex flex-col">
              <span className="grid grid-cols-2 gap-3 pb-1">
                <span />
                <span className={heading}>
                  {withNode(
                    words.plannedRate,
                    <span className="font-semibold">{full(target)}</span>,
                  )}
                </span>
              </span>
              {read.map((each) => (
                <div
                  key={each.id}
                  data-mark={each.id}
                  className={cn(
                    "flex flex-col gap-2 border-t border-plot-grid py-2.5",
                    active === each.id && "bg-plot-band",
                  )}
                >
                  <span className="grid grid-cols-[1fr_1fr] items-center gap-3">
                    {nameOf(each)}
                    {rateBar(each)}
                  </span>
                  <span className="relative block">
                    {guides}
                    {timeBar(each)}
                    {planLine}
                  </span>
                </div>
              ))}
              {scale}
              {planName}
            </div>
          ) : (
            <div className="grid grid-cols-[auto_minmax(0,2fr)_minmax(0,3fr)] gap-x-6">
              <span />
              <span className={heading}>
                {withNode(words.plannedRate, <span className="font-semibold">{full(target)}</span>)}
              </span>
              {planName}
              {read.map((each) => (
                <div
                  key={each.id}
                  data-mark={each.id}
                  className={cn(
                    "col-span-full grid h-12 grid-cols-subgrid items-center border-t border-plot-grid",
                    active === each.id && "bg-plot-band",
                  )}
                >
                  {nameOf(each)}
                  {rateBar(each)}
                  <span className="relative flex h-full items-center">
                    {guides}
                    <span className="relative w-full">{timeBar(each)}</span>
                    {planLine}
                  </span>
                </div>
              ))}
              <span />
              <span />
              {scale}
            </div>
          )}
        </div>
      )}
    </Drawing>
  );
}
