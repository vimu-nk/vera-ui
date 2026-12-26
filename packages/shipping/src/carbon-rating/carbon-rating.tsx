import { CheckCircle, WarningOctagon } from "@phosphor-icons/react";
import { cn, Icon } from "@vera-ui/react";
import {
  chartWords,
  Drawing,
  type DrawnChartProps,
  drawnModel,
  drawnMotion,
  useDrawn,
  writers,
} from "@vera-ui/react/chart-kit";
import { useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { carbonRatingWords, shippingWords } from "../words";
import {
  attainedCarbon,
  type CarbonLetter,
  type CarbonRules,
  carbonLetter,
  carbonLimits,
  containerShipRules,
  LETTERS,
} from "./cii";

export interface CarbonRatingProps extends Omit<DrawnChartProps, "format"> {
  /** The size of the vessel, in deadweight tonnes. */
  deadweight: number;
  /** The year that the numbers belong to. */
  year: number;
  /** Emitted so far this year, in tonnes. */
  co2: number;
  /** Sailed so far this year, in nautical miles. */
  distance: number;
  /** What she will have sailed by the end of the year. Adds how much room is left. */
  yearDistance?: number;
  /** The worst rating that is still fine. @default "C" */
  goal?: CarbonLetter;
  /** Earlier years, as they were rated. */
  history?: readonly { year: number; attained: number }[];
  /** The last year to look ahead to. @default 2030 */
  until?: number;
  /** Reference line, bands and yearly cuts, for another type of vessel. @default the IMO's rules for container ships */
  rules?: CarbonRules;
}

/** From best to worst on Vera's two-sided scale, which people who are color-blind can tell apart. */
const STEP: Record<CarbonLetter, number> = { A: 7, B: 6, C: 4, D: 2, E: 1 };
const fill = (letter: CarbonLetter) => `var(--vera-color-chart-diverging-0${STEP[letter]})`;
const ink = (letter: CarbonLetter) => `var(--vera-color-chart-diverging-text-0${STEP[letter]})`;

/**
 * The A to E carbon rating of a vessel, how much room is left this year, and what the same sailing
 * would be rated as the limits tighten. This is the IMO's Carbon Intensity Indicator (CII).
 */
export function CarbonRating({
  label,
  deadweight,
  year,
  co2,
  distance,
  yearDistance,
  goal = "C",
  history = [],
  until = 2030,
  rules = containerShipRules,
  className,
}: CarbonRatingProps): ReactElement {
  const words = useWords("carbonRating", carbonRatingWords);
  const common = useWords("shipping", shippingWords);
  const charts = useWords("chart", chartWords);
  const attained = attainedCarbon(co2, distance, deadweight);
  const first = Math.min(year, ...history.map((each) => each.year));
  const years = Object.keys(rules.cuts)
    .map(Number)
    .filter((each) => each >= first && each <= Math.max(until, year))
    .map((each) => {
      const limits = carbonLimits(deadweight, each, rules);
      const past = history.find((one) => one.year === each)?.attained;
      const value = each < year ? (past ?? null) : attained;
      return {
        year: each,
        limits,
        value,
        letter: value === null ? null : carbonLetter(value, limits),
        ahead: each > year,
      };
    });
  type Year = (typeof years)[number];
  const today = years.find((each) => each.year === year) as Year;
  const letter = today.letter as CarbonLetter;
  const line = today.limits[Math.min(3, LETTERS.indexOf(goal))] as number;
  // At the pace so far, what is left under the goal's limit at the end of the year.
  const spare =
    yearDistance === undefined || goal === "E"
      ? null
      : ((line - attained) * deadweight * yearDistance) / 1e6;
  const slips = years.find(
    (each) => each.ahead && each.letter !== null && each.letter > goal && letter <= goal,
  );

  const after = LETTERS[LETTERS.indexOf(goal) + 1] as CarbonLetter;
  /** "2028, if nothing changes" */
  const named = (each: (typeof years)[number]) =>
    each.ahead
      ? words.ifNothingChanges(String(each.year))
      : each.year === year
        ? words.soFar(String(year))
        : String(each.year);

  const { model, scope, settings } = useDrawn((s) => {
    const { full } = writers({ decimals: 2 }, s);
    const round = writers({ decimals: 0 }, s).full;
    return drawnModel(
      {
        label,
        xLabel: words.year,
        series: [
          { key: "value", name: words.grams, write: full },
          {
            key: "letter",
            name: words.rating,
            text: true,
            write: (value) => LETTERS[value] ?? "",
          },
          { key: "limit", name: words.limitFor(goal), write: full },
        ],
        rows: years.map((each) => ({
          id: String(each.year),
          label: String(each.year),
          values: {
            value: each.value,
            letter: each.letter === null ? null : LETTERS.indexOf(each.letter),
            limit: each.limits[Math.min(3, LETTERS.indexOf(goal))] as number,
          },
          state: each.ahead
            ? ("forecast" as const)
            : each.year === year
              ? ("so-far" as const)
              : undefined,
        })),
        takeaway: [
          words.rated(letter, String(year)),
          spare !== null &&
            (spare >= 0
              ? words.spare(common.tonnes(round(spare)), after)
              : words.over(common.tonnes(round(-spare)), goal)),
          slips?.letter && words.slips(slips.letter, String(slips.year)),
        ]
          .filter(Boolean)
          .join(" "),
      },
      s,
    );
  });
  const { full } = writers({ decimals: 2 }, settings);
  const whole = writers({ decimals: 0 }, settings).full;

  const values = years.flatMap((each) => [
    ...each.limits,
    ...(each.value === null ? [] : [each.value]),
  ]);
  const low = Math.min(...values) * 0.93;
  const high = Math.max(...values) * 1.05;
  const up = (value: number) => ((value - low) / (high - low)) * 100;
  const tall = scope.height ? scope.height - 130 : 170;

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      marks={years.map((each) => ({
        id: String(each.year),
        title: named(each),
        rows: [
          { key: "letter", name: words.rating, value: each.letter },
          {
            key: "value",
            name: words.attained,
            value: each.value === null ? null : full(each.value),
          },
          ...LETTERS.slice(0, 4).map((one, i) => ({
            key: one,
            name: words.upTo(one),
            value: full(each.limits[i] as number),
          })),
        ],
        footer: words.unit,
      }))}
    >
      {(active) => {
        const shown = years.find((each) => String(each.year) === active) ?? today;
        const span = [shown.limits[0] * 0.86, shown.limits[3] * 1.12] as const;
        const along = (value: number) =>
          Math.max(1, Math.min(99, ((value - span[0]) / (span[1] - span[0])) * 100));
        const edges = [0, ...shown.limits.map(along), 100];
        return (
          <div aria-hidden="true" className="flex min-w-0 flex-col gap-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <span
                style={{
                  backgroundColor: fill(shown.letter ?? "C"),
                  color: ink(shown.letter ?? "C"),
                }}
                className="flex size-14 shrink-0 items-center justify-center rounded-container type-metric-02 font-semibold transition-colors duration-fast-02 reduced-motion:transition-none"
              >
                {shown.letter ?? "?"}
              </span>
              <span className="flex min-w-40 flex-1 flex-col">
                <span className="type-heading-03 text-plot-series-text tabular-nums">
                  {shown.value === null ? charts.noData : words.gramsShort(full(shown.value))}
                </span>
                <span className="type-label-01 text-plot-note">{words.unitIn(named(shown))}</span>
              </span>
              {spare !== null && (
                <span className="flex flex-col">
                  <span
                    className={cn(
                      "flex items-center gap-1.5 type-heading-02 tabular-nums",
                      spare >= 0 ? "text-meter-text-success" : "text-meter-text-danger",
                    )}
                  >
                    <Icon
                      icon={spare >= 0 ? CheckCircle : WarningOctagon}
                      size={18}
                      weight="fill"
                    />
                    {common.tonnes(whole(Math.abs(spare)))}
                  </span>
                  <span className="type-label-01 text-plot-note">
                    {spare >= 0 ? words.toSpare(after) : words.tooMuch(goal)}
                  </span>
                </span>
              )}
            </div>

            <div className="relative pt-3 pb-5">
              <div className="relative flex h-7 items-end">
                {LETTERS.map((one, i) => {
                  const here = one === shown.letter;
                  const middle = ((edges[i] as number) + (edges[i + 1] as number)) / 2;
                  // The letter keeps clear of the pin.
                  const right = shown.value !== null && along(shown.value) < middle;
                  return (
                    <span
                      key={one}
                      style={{
                        width: `${(edges[i + 1] as number) - (edges[i] as number)}%`,
                        backgroundColor: fill(one),
                        color: ink(one),
                        ...drawnMotion,
                      }}
                      className={cn(
                        "flex items-center rounded-drawing border-x border-(--vera-plot-surface) type-label-01 font-semibold",
                        "transition-[width,height] reduced-motion:transition-none",
                        here
                          ? cn("h-7 px-2", right ? "justify-end" : "justify-start")
                          : "h-5 justify-center",
                      )}
                    >
                      {one}
                    </span>
                  );
                })}
              </div>
              {shown.value !== null && (
                <span
                  style={{ left: `${along(shown.value)}%`, ...drawnMotion }}
                  className="absolute top-0 bottom-5 w-0.5 -translate-x-1/2 bg-drawing-pin-background outline-2 outline-(--vera-plot-surface) transition-[left] reduced-motion:transition-none"
                >
                  <span className="absolute -top-0.5 left-1/2 size-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-drawing-pin-background" />
                </span>
              )}
              {shown.limits.map((limit) => (
                <span
                  key={limit}
                  style={{ left: `${along(limit)}%`, ...drawnMotion }}
                  className="absolute bottom-0 -translate-x-1/2 font-condensed type-label-condensed-01 text-plot-tick tabular-nums transition-[left] reduced-motion:transition-none"
                >
                  {full(limit)}
                </span>
              ))}
            </div>

            {years.length > 1 && (
              <div className="flex flex-col gap-1.5">
                <span className="type-label-01 text-plot-note">{words.yearsNote}</span>
                <div className="relative flex" style={{ height: tall }}>
                  {years.map((each) => {
                    const cuts = [0, ...each.limits.map(up), 100];
                    return (
                      <span
                        key={each.year}
                        data-mark={String(each.year)}
                        className="relative min-w-0 flex-1 px-px"
                      >
                        {LETTERS.map((one, i) => (
                          <span
                            key={one}
                            style={{
                              bottom: `${cuts[i]}%`,
                              height: `${(cuts[i + 1] as number) - (cuts[i] as number)}%`,
                              backgroundColor: `color-mix(in oklab, ${fill(one)} ${
                                each.letter === one ? 62 : 26
                              }%, var(--vera-plot-surface))`,
                            }}
                            className="absolute inset-x-px border-b border-(--vera-plot-surface) ps-1 font-condensed type-label-condensed-01 text-plot-series-text"
                          >
                            {each === years[0] && one}
                          </span>
                        ))}
                        {active === String(each.year) && (
                          <span className="absolute inset-x-px inset-y-0 z-1 rounded-drawing outline-2 outline-drawing-active" />
                        )}
                        {each.value !== null && (
                          <span
                            style={{ bottom: `${up(each.value)}%` }}
                            className={cn(
                              "absolute left-1/2 z-2 size-3.5 -translate-x-1/2 translate-y-1/2 rounded-full border-[3px]",
                              each.ahead
                                ? "border-drawing-pin-background bg-(--vera-plot-surface)"
                                : "border-(--vera-plot-surface) bg-drawing-pin-background outline-2 outline-drawing-pin-background",
                            )}
                          />
                        )}
                      </span>
                    );
                  })}
                  <Trail years={years} up={up} />
                </div>
                <div className="flex">
                  {years.map((each) => (
                    <span
                      key={each.year}
                      className={cn(
                        "flex min-w-0 flex-1 flex-col items-center font-condensed type-label-condensed-01 tabular-nums",
                        each === shown ? "font-semibold text-plot-series-text" : "text-plot-tick",
                      )}
                    >
                      {each.year}
                      <span className="font-semibold text-plot-series-text">{each.letter}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }}
    </Drawing>
  );
}

/** Joins the dots: a solid line for what was sailed, a dashed one for the years ahead. */
function Trail({
  years,
  up,
}: {
  years: readonly { value: number | null; ahead: boolean }[];
  up: (value: number) => number;
}): ReactElement {
  const at = years.flatMap((each, i) =>
    each.value === null
      ? []
      : [{ x: ((i + 0.5) / years.length) * 100, y: 100 - up(each.value), ahead: each.ahead }],
  );
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-1 size-full overflow-visible"
    >
      {at.slice(1).map((to, i) => {
        const from = at[i] as (typeof at)[number];
        return (
          <line
            key={to.x}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            strokeWidth={2}
            strokeDasharray={to.ahead ? "4 4" : undefined}
            vectorEffect="non-scaling-stroke"
            className="stroke-drawing-pin-background"
          />
        );
      })}
    </svg>
  );
}
