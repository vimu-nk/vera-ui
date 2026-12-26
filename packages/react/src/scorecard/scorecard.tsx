import { Fragment, type ReactElement, type ReactNode } from "react";
import { useFormat } from "../formatted-value/format-provider";
import {
  EmptyValue,
  type FormatValueOptions,
  formatValue,
} from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { NavAnchor } from "../lib/nav-link";
import { useWidth } from "../lib/use-width";
import { useWords, withNode } from "../lib/use-words";
import { Sparkline } from "../sparkline/sparkline";
import { type Status, StatusIndicator } from "../status-indicator/status-indicator";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../table/table";
import { type GoodDirection, Trend } from "../trend/trend";
import { scorecardWords } from "./words";

export type ScoreStatus = "on-target" | "close" | "behind" | "no-data";

export interface ScorecardMeasure {
  id?: string;
  /** In Title Case: "On-Time Delivery". */
  label: string;
  /** Where it is now. Nothing says "No Data". */
  actual: number | null;
  /** Where it should be. */
  target: number;
  /** `reach` is a goal to meet; `limit` is a ceiling to stay under. @default "reach" */
  goal?: "reach" | "limit";
  format?: FormatValueOptions;
  /** The change on the period before: 0.04 is up 4%. */
  change?: number | null;
  /** How `change` reads, when it is not a percentage: `{ type: "currency" }`. */
  changeFormat?: FormatValueOptions;
  /** The last months or weeks, oldest first. */
  history?: readonly (number | null)[];
  /** Your own verdict, when the numbers alone don't decide it. */
  status?: ScoreStatus;
  /** Who looks after it, or anything else worth a few words. */
  note?: ReactNode;
  href?: string;
}

export interface ScorecardGroup {
  /** In Title Case: "Customers". */
  label: string;
  measures: readonly ScorecardMeasure[];
}

export interface ScorecardProps {
  /** In Title Case: "Terminal Scorecard, December". */
  label: string;
  /** The measures, under headings. */
  groups: readonly ScorecardGroup[];
  /** How far from the target still counts as close. 0.05 is within 5%. @default 0.05 */
  closeWithin?: number;
  /** What `change` is compared with: "on November". */
  comparison?: string;
  /** Names the small charts: "Last 12 Months". @default "History" */
  historyLabel?: string;
  hideLabel?: boolean;
  /** A box around it. @default true */
  framed?: boolean;
  className?: string;
}

const LOOK: Record<ScoreStatus, [Status, "onTarget" | "close" | "behind" | "noData", string]> = {
  "on-target": ["success", "onTarget", "bg-support-success-icon"],
  close: ["warning", "close", "bg-support-warning-icon"],
  behind: ["danger", "behind", "bg-support-danger-icon"],
  "no-data": ["neutral", "noData", "bg-chart-gridline"],
};
const LIMIT_WORDS = {
  "on-target": "withinLimit",
  close: "justOver",
  behind: "overLimit",
  "no-data": "noData",
} as const satisfies Record<ScoreStatus, string>;
const ORDER: readonly ScoreStatus[] = ["on-target", "close", "behind", "no-data"];

/** The verdict on a measure: on target, close to it, or behind. */
export function scoreOf(measure: ScorecardMeasure, closeWithin = 0.05): ScoreStatus {
  if (measure.status) return measure.status;
  const { actual, target, goal = "reach" } = measure;
  if (actual === null) return "no-data";
  const short = goal === "reach" ? target - actual : actual - target;
  if (short <= 0) return "on-target";
  return short <= Math.abs(target) * closeWithin ? "close" : "behind";
}

/**
 * Many measures against their targets on one page: the number, where it should be, which way it
 * is going and a verdict in words. The chips on top count the verdicts.
 */
export function Scorecard({
  label,
  groups,
  closeWithin = 0.05,
  comparison,
  historyLabel: givenHistory,
  hideLabel = false,
  framed = true,
  className,
}: ScorecardProps): ReactElement {
  const words = useWords("scorecard", scorecardWords);
  const historyLabel = givenHistory ?? words.history;
  const settings = useFormat();
  const [box, width] = useWidth<HTMLElement>();
  const narrow = width > 0 && width < 640;
  const all = groups.flatMap((group) => group.measures);
  const scores = all.map((measure) => scoreOf(measure, closeWithin));
  const any = (test: (measure: ScorecardMeasure) => unknown) => all.some(test);
  const hasChange = any((measure) => measure.change !== undefined);
  const hasHistory = any((measure) => measure.history);

  const key = (measure: ScorecardMeasure) => measure.id ?? measure.label;
  const write = (measure: ScorecardMeasure, value: number | null) =>
    value === null ? (
      <EmptyValue label={words.noDataYet} />
    ) : (
      formatValue(value, measure.format, settings)
    );
  const good = (measure: ScorecardMeasure): GoodDirection =>
    measure.goal === "limit" ? "down" : "up";
  const parts = (measure: ScorecardMeasure) => {
    const score = scoreOf(measure, closeWithin);
    const [status, verdict] = LOOK[score];
    // From 93% to 94% is one point, not one percent.
    const inPoints = measure.format?.type === "percent" && !measure.changeFormat;
    return {
      name: measure.href ? (
        <NavAnchor
          href={measure.href}
          className="text-link-text underline-offset-2 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus"
        >
          {measure.label}
        </NavAnchor>
      ) : (
        measure.label
      ),
      target: (
        <>
          {measure.goal === "limit"
            ? withNode(
                words.atMost,
                formatValue(measure.target, measure.format, settings),
                "text-plot-note",
              )
            : formatValue(measure.target, measure.format, settings)}
        </>
      ),
      change:
        measure.change === undefined ? null : (
          <Trend
            {...(inPoints
              ? { type: "number", decimals: 1, comparison: words.points }
              : measure.changeFormat)}
            size="sm"
            change={inPoints && measure.change !== null ? measure.change * 100 : measure.change}
            goodWhen={good(measure)}
            emptyText={words.new}
          />
        ),
      history: measure.history && (
        <Sparkline
          values={measure.history}
          label={`${measure.label}, ${historyLabel}`}
          target={measure.target}
          format={measure.format}
          width={96}
          height={24}
        />
      ),
      status: (
        <StatusIndicator status={status}>
          {measure.goal === "limit" ? words[LIMIT_WORDS[score]] : words[verdict]}
        </StatusIndicator>
      ),
    };
  };
  return (
    <section ref={box} aria-label={label} className={cn("flex min-w-0 flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        {!hideLabel && <p className="type-heading-compact-01 text-plot-series-text">{label}</p>}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span aria-hidden className="flex h-3 gap-[3px]">
            {ORDER.flatMap((status) =>
              all
                .filter((measure) => scoreOf(measure, closeWithin) === status)
                .map((measure) => (
                  <span key={key(measure)} className={cn("w-2 rounded-[2px]", LOOK[status][2])} />
                )),
            )}
          </span>
          <span className="type-body-compact-01 text-plot-series-text">
            {withNode(
              words.areOnTarget,
              <span className="font-semibold tabular-nums">
                {words.count(scores.filter((score) => score === "on-target").length, scores.length)}
              </span>,
            )}
          </span>
        </div>
      </div>
      {narrow ? (
        groups.map((group) => (
          <section key={group.label} aria-label={group.label} className="flex flex-col">
            <p className="border-b border-table-border pb-1.5 type-label-01 font-medium text-table-header-text">
              {group.label}
            </p>
            <ul className="m-0 list-none p-0">
              {group.measures.map((measure) => {
                const part = parts(measure);
                return (
                  <li
                    key={key(measure)}
                    className="flex flex-col gap-1 border-b border-table-divider py-3 type-body-compact-01 last:border-b-0"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-medium text-table-text">{part.name}</span>
                      {part.status}
                    </span>
                    <span className="flex items-end justify-between gap-3">
                      <span className="flex flex-col gap-1">
                        <span className="tabular-nums">
                          <span className="type-heading-02">{write(measure, measure.actual)}</span>{" "}
                          <span className="text-plot-note">
                            {measure.goal === "limit"
                              ? part.target
                              : withNode(words.targetOf, part.target)}
                          </span>
                        </span>
                        {part.change}
                      </span>
                      {part.history}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      ) : (
        <Table label={label} hideLabel framed={framed}>
          <TableHead>
            <TableRow>
              <TableHeaderCell>{words.measure}</TableHeaderCell>
              <TableHeaderCell align="end">{words.actual}</TableHeaderCell>
              <TableHeaderCell align="end">{words.target}</TableHeaderCell>
              {hasChange && (
                <TableHeaderCell>
                  {words.change}
                  {comparison && <span className="font-normal"> {comparison}</span>}
                </TableHeaderCell>
              )}
              {hasHistory && <TableHeaderCell>{historyLabel}</TableHeaderCell>}
              <TableHeaderCell>{words.status}</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {groups.map((group) => (
              <Fragment key={group.label}>
                {groups.length > 1 && (
                  <TableRow className="bg-table-summary-background">
                    <TableHeaderCell
                      scope="colgroup"
                      colSpan={4 + Number(hasChange) + Number(hasHistory)}
                      className="h-8 type-label-01 text-table-header-text"
                    >
                      {group.label}
                    </TableHeaderCell>
                  </TableRow>
                )}
                {group.measures.map((measure) => {
                  const part = parts(measure);
                  return (
                    <TableRow key={key(measure)}>
                      <TableHeaderCell scope="row">
                        <span className="flex flex-col">
                          {part.name}
                          {measure.note && (
                            <span className="type-helper-01 font-normal text-plot-note">
                              {measure.note}
                            </span>
                          )}
                        </span>
                      </TableHeaderCell>
                      <TableCell align="end" className="font-semibold">
                        {write(measure, measure.actual)}
                      </TableCell>
                      <TableCell align="end">{part.target}</TableCell>
                      {hasChange && <TableCell>{part.change}</TableCell>}
                      {hasHistory && <TableCell>{part.history}</TableCell>}
                      <TableCell className="whitespace-nowrap">{part.status}</TableCell>
                    </TableRow>
                  );
                })}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}
