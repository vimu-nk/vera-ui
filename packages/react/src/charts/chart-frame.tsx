import { ArrowsOut, ChartLineUp, Info, Ruler, Table as TableIcon, X } from "@phosphor-icons/react";
import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Container } from "../container/container";
import { Dialog, DialogContent } from "../dialog/dialog";
import { EmptyState } from "../empty-state/empty-state";
import { useFormat } from "../formatted-value/format-provider";
import { formatValue } from "../formatted-value/formatted-value";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { InfoTip } from "../info-tip/info-tip";
import { daysBetween, toDay } from "../lib/time";
import { useWords, withNode } from "../lib/use-words";
import { Skeleton } from "../skeleton/skeleton";
import { ToggleButton } from "../toggle-button/toggle-button";
import { chartFrameWords } from "./chart.words";
import { ChartDownload } from "./chart-download";
import { type ChartModel, describe, describeChange } from "./model";
import { type ChartPick, type ChartScope, ChartScopeProvider, useSeriesState } from "./scope";

export interface ChartFrameProps {
  /** What the chart shows, in Title Case: "Net Pay by Month". */
  title: string;
  /** One chart. */
  children: ReactNode;
  /**
   * One sentence that says what the chart means, so people don't have to work it out. By default
   * Vera writes it from the data. Give your own when you know the reason, or `false` for none.
   */
  takeaway?: ReactNode | false;
  /** Explains how the numbers are worked out, in an Info Tip. */
  help?: ReactNode;
  /** Your own buttons before the frame's: a period picker, a filter. */
  actions?: ReactNode;
  /** Where the numbers come from, or when they were updated. */
  footer?: ReactNode;
  /** Says that some of the data is missing: "Albany has not sent September yet." */
  notice?: ReactNode;
  /** `no-match` is for filters that leave nothing. @default "ready" */
  state?: "ready" | "loading" | "empty" | "no-match" | "error";
  /** Your own words for `empty`, usually an `EmptyState size="sm"`. */
  empty?: ReactNode;
  /** For `no-match`. */
  onClearFilters?: () => void;
  onRetry?: () => void;
  /** Lets people see the numbers as a table. @default true */
  table?: boolean;
  /** Lets people save the chart as a picture, or its numbers for a spreadsheet. @default true */
  download?: boolean;
  /** Lets people open the chart on the whole screen. @default true */
  fullScreen?: boolean;
  /** Lets people pick two points and read the difference. @default true for charts over time */
  measure?: boolean;
  /** The space kept while loading, so the page doesn't jump. @default 280 */
  height?: number;
  /** @default 2 */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

/**
 * The box around a chart: its title, what it means in a sentence, and the tools people need:
 * the same numbers as a table, the difference between two points, and the whole screen.
 */
export function ChartFrame({
  title,
  children,
  takeaway,
  help,
  actions,
  footer,
  notice,
  state = "ready",
  empty,
  onClearFilters,
  onRetry,
  table = true,
  download = true,
  fullScreen = true,
  measure,
  height = 280,
  headingLevel = 2,
  className,
}: ChartFrameProps): ReactElement {
  const words = useWords("chartFrame", chartFrameWords);
  const frame = useFrame(title);
  const [open, setOpen] = useState(false);
  const ready = state === "ready";
  return (
    <Container
      title={title}
      headingLevel={headingLevel}
      className={className}
      state={state === "no-match" ? "empty" : state}
      onRetry={onRetry}
      errorText={words.failed}
      skeleton={<ChartSkeleton height={height} />}
      empty={
        <div className="flex items-center justify-center" style={{ minHeight: height }}>
          {state === "no-match" ? (
            <EmptyState
              size="sm"
              headingLevel={headingLevel === 4 ? 4 : 3}
              title={words.noMatch}
              kind="no-results"
              actions={
                onClearFilters && (
                  <Button variant="secondary" size="sm" onClick={onClearFilters}>
                    {words.clearFilters}
                  </Button>
                )
              }
            >
              {words.noMatchText}
            </EmptyState>
          ) : (
            (empty ?? (
              <EmptyState
                size="sm"
                headingLevel={headingLevel === 4 ? 4 : 3}
                icon={ChartLineUp}
                title={words.empty}
              >
                {words.emptyText}
              </EmptyState>
            ))
          )}
        </div>
      }
      actions={
        <span className="flex items-center gap-1">
          {help && <InfoTip label={words.about(title)}>{help}</InfoTip>}
          {actions}
          {ready && (
            <>
              <FrameTools
                frame={frame}
                title={title}
                table={table}
                download={download}
                measure={measure}
              />
              {fullScreen && (
                <IconButton
                  icon={ArrowsOut}
                  label={words.fullScreen}
                  variant="ghost"
                  size="sm"
                  onClick={() => setOpen(true)}
                />
              )}
            </>
          )}
        </span>
      }
      footer={footer}
    >
      <FrameBody frame={frame} takeaway={takeaway} notice={notice}>
        {children}
      </FrameBody>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={title} size="full">
          <WholeScreen
            title={title}
            takeaway={takeaway}
            notice={notice}
            table={table}
            download={download}
            measure={measure}
          >
            {children}
          </WholeScreen>
        </DialogContent>
      </Dialog>
    </Container>
  );
}

interface Frame {
  model: ChartModel | null;
  scope: ChartScope;
  body: RefObject<HTMLDivElement | null>;
  setView: (view: "chart" | "table") => void;
  setMeasuring: (on: boolean) => void;
  clear: () => void;
}

function useFrame(title: string, height?: number): Frame {
  const [model, setModel] = useState<ChartModel | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<"chart" | "table">("chart");
  const [measuring, setOn] = useState(false);
  const [picks, setPicks] = useState<readonly ChartPick[]>([]);
  const { hidden, toggle, active, setActive } = useSeriesState();
  const pick = useCallback(
    // A third point starts again.
    (next: ChartPick) => setPicks((now) => (now.length === 1 ? [...now, next] : [next])),
    [],
  );
  const setMeasuring = useCallback((on: boolean) => {
    setOn(on);
    setPicks([]);
  }, []);
  const clear = useCallback(() => setPicks([]), []);
  const scope = useMemo<ChartScope>(
    () => ({
      framed: true,
      title,
      view,
      height,
      hidden,
      toggle,
      active,
      setActive,
      measuring,
      picks,
      pick,
      report: setModel,
    }),
    [title, view, height, hidden, toggle, active, setActive, measuring, picks, pick],
  );
  return { model, scope, body, setView, setMeasuring, clear };
}

function FrameTools({
  frame,
  title,
  table,
  download,
  measure,
}: {
  frame: Frame;
  title: string;
  table: boolean;
  download: boolean;
  measure: boolean | undefined;
}): ReactElement {
  const words = useWords("chartFrame", chartFrameWords);
  const { model, scope, setView, setMeasuring } = frame;
  const measurable =
    model !== null &&
    model.kind !== "share" &&
    model.rows.length > 1 &&
    (measure ?? model.axis.kind === "time");
  return (
    <>
      {measurable && scope.view === "chart" && (
        <ToggleButton
          icon={Ruler}
          iconOnly
          variant="ghost"
          size="sm"
          pressed={scope.measuring}
          onPressedChange={setMeasuring}
        >
          {words.measure}
        </ToggleButton>
      )}
      {table && (
        <ToggleButton
          icon={TableIcon}
          iconOnly
          variant="ghost"
          size="sm"
          pressed={scope.view === "table"}
          onPressedChange={(on) => {
            setView(on ? "table" : "chart");
            if (on) setMeasuring(false);
          }}
        >
          {words.showTable}
        </ToggleButton>
      )}
      {download && model && <ChartDownload title={title} model={model} body={frame.body} />}
    </>
  );
}

function FrameBody({
  frame,
  takeaway,
  notice,
  children,
}: {
  frame: Frame;
  takeaway: ReactNode | false;
  notice: ReactNode;
  children: ReactNode;
}): ReactElement {
  const settings = useFormat();
  const { model, scope } = frame;
  const sentence =
    takeaway === false
      ? null
      : (takeaway ?? (model ? describe(model, settings, scope.hidden) : null));
  return (
    <div ref={frame.body} className="flex min-w-0 flex-col gap-3">
      {sentence && <p className="type-body-compact-01 text-plot-takeaway">{sentence}</p>}
      {notice && (
        <p className="flex items-start gap-1.5 type-helper-01 text-plot-note">
          <Icon icon={Info} size="sm" className="mt-px shrink-0" />
          <span>{notice}</span>
        </p>
      )}
      {scope.measuring && model && <Measurement frame={frame} model={model} />}
      <ChartScopeProvider value={scope}>{children}</ChartScopeProvider>
    </div>
  );
}

function WholeScreen({
  title,
  takeaway,
  notice,
  table,
  download,
  measure,
  children,
}: {
  title: string;
  takeaway: ReactNode | false;
  notice: ReactNode;
  table: boolean;
  download: boolean;
  measure: boolean | undefined;
  children: ReactNode;
}): ReactElement {
  const [room, setRoom] = useState(480);
  useEffect(() => {
    const read = () => setRoom(Math.max(240, window.innerHeight - 260));
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  const frame = useFrame(title, room);
  return (
    <div
      className="flex flex-col gap-2"
      // Rings and label edges take the color of what is behind them, here the dialog.
      style={{ "--vera-plot-surface": "var(--vera-modal-background)" } as CSSProperties}
    >
      <div className="flex justify-end gap-1">
        <FrameTools
          frame={frame}
          title={title}
          table={table}
          download={download}
          measure={measure}
        />
      </div>
      <FrameBody frame={frame} takeaway={takeaway} notice={notice}>
        {children}
      </FrameBody>
    </div>
  );
}

/** The strip that says how far apart two points are. */
function Measurement({ frame, model }: { frame: Frame; model: ChartModel }): ReactElement {
  const settings = useFormat();
  const words = useWords("chartFrame", chartFrameWords);
  const { picks } = frame.scope;
  const ends = picks
    .flatMap((pick) => {
      const index = model.rows.findIndex((row) => row.id === pick.row);
      const row = model.rows[index];
      const series = model.series.find((each) => each.key === pick.series);
      const value = row?.values[pick.series];
      return row && series && value !== null && value !== undefined
        ? [{ row, series, value, index }]
        : [];
    })
    .sort((a, b) => a.index - b.index);
  const [from, to] = ends;
  const many = model.series.length > 1;
  const same = many && from?.series === to?.series;
  // The difference between two percentages is in points, not in percent.
  const percent = model.format.type === "percent";
  const change =
    from && to ? describeChange(from.value, to.value, model.format, settings) : undefined;
  const name = (end: NonNullable<typeof from>) =>
    many ? `${end.series.name}, ${end.row.spoken}` : end.row.label;
  return (
    <div
      role="status"
      className="flex min-h-8 items-center gap-3 rounded-plot bg-plot-measure-background px-3 py-1.5 type-body-compact-01 text-plot-series-text"
    >
      <Icon icon={Ruler} size="sm" className="shrink-0 text-plot-measure" />
      <span className="min-w-0 flex-1">
        {!from ? (
          words.pickTwo
        ) : !to ? (
          withNode(words.pickSecond, <span className="font-semibold">{name(from)}</span>)
        ) : (
          <>
            {same && `${from.series.name}: `}
            {withNode(
              (slot) =>
                words.difference(
                  slot,
                  same ? from.row.spoken : name(from),
                  same ? to.row.spoken : name(to),
                  spanBetween(model, from.row.x, to.row.x, words, settings.timeZone),
                ),
              <>
                <span className="font-semibold tabular-nums">
                  {percent
                    ? change?.text
                    : formatValue(
                        to.value - from.value,
                        { ...model.format, signed: true },
                        settings,
                      )}
                </span>
                {!percent && change?.direction !== "level" && (
                  <span className="tabular-nums"> ({change?.text})</span>
                )}
              </>,
            )}
          </>
        )}
      </span>
      {from && (
        <IconButton
          icon={X}
          label={words.startAgain}
          variant="ghost"
          size="sm"
          onClick={frame.clear}
        />
      )}
    </div>
  );
}

function spanBetween(
  model: ChartModel,
  from: string | number | Date,
  to: string | number | Date,
  words: typeof chartFrameWords,
  timeZone?: string,
): string {
  const { axis } = model;
  if (axis.kind !== "time") return "";
  const count = (n: number, unit: "years" | "months" | "days" | "hours") =>
    n === 0 ? "" : words[unit](n);
  const zone = axis.plain ? "UTC" : timeZone;
  const a = toDay(axis.at(from), zone);
  const b = toDay(axis.at(to), zone);
  const months =
    (Number(b.slice(0, 4)) - Number(a.slice(0, 4))) * 12 +
    Number(b.slice(5, 7)) -
    Number(a.slice(5, 7));
  if (axis.grain === "year") return count(Math.round(months / 12), "years");
  if (axis.grain === "month") return count(months, "months");
  if (axis.grain === "day") return count(daysBetween(a, b), "days");
  return count(Math.round((axis.at(to) - axis.at(from)) / 360_000) / 10, "hours");
}

const BARS = [38, 62, 48, 74, 58, 86, 70, 94, 64, 80];

/** Bars of different heights that rise and settle, so it is plain that a chart is coming. */
function ChartSkeleton({ height }: { height: number }): ReactElement {
  return (
    <div className="flex items-end gap-[3%] border-b border-plot-grid" style={{ height }}>
      {BARS.map((tall, i) => (
        <Skeleton
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
          key={i}
          index={i}
          height={`${tall}%`}
          className="flex-1 rounded-b-none"
        />
      ))}
    </div>
  );
}
