import type { FormatSettings } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { wordsFor } from "../lib/words";
import { type ChartX, readAxis, type XAxis } from "./axis";
import { chartWords } from "./chart.words";
import { type ChartColor, colorAt } from "./colors";

/** One line, area or set of bars. */
export interface ChartSeries<Row> {
  /** The field of a row that holds its numbers. */
  key: keyof Row & string;
  /** In Title Case: "Net Pay". @default the key */
  name?: string;
  /** @default the next chart color. It stays the same when other series are hidden. */
  color?: ChartColor;
  /** Its mark in the key. The charts set this themselves. */
  mark?: "square" | "line";
}

export interface ModelSeries {
  key: string;
  name: string;
  color: ChartColor;
  /** Writes its numbers another way than the chart's own format: a share beside amounts. */
  write?: (value: number) => string;
  /** Its numbers stand for words, such as a place in a list of ports. Files get the words too. */
  text?: boolean;
  /** How its key looks, when a chart holds bars and lines. */
  mark?: "square" | "line";
}

export interface ModelRow {
  id: string;
  x: ChartX;
  /** As it reads in the tooltip and the table: "December 2026". */
  label: string;
  /** As it reads in a sentence: "December". */
  spoken: string;
  values: Record<string, number | null>;
  /** What people read in place of a number, by series: "7 of 10". */
  texts?: Record<string, string | undefined>;
  /** Not final: the period is not over yet, or it is a forecast. */
  state?: "so-far" | "forecast";
}

/** What a chart shows, as plain data, for its key, its table, its takeaway and its Chart Frame. */
export interface ChartModel {
  label: string;
  /** Names the first column of the table: "Month". */
  xLabel: string;
  kind: "trend" | "ranking" | "share";
  series: readonly ModelSeries[];
  rows: readonly ModelRow[];
  axis: XAxis;
  format: FormatValueOptions;
  /** The sentence over the chart, for kinds that `describe` does not know. Null for none. */
  takeaway?: string | null;
}

export interface ChartDataProps<Row> {
  /** What the chart shows, in Title Case: "Net Pay by Month". The Chart Frame's title, if any. */
  label?: string;
  /** One row for each place along the chart, in order. */
  data: readonly Row[];
  /** The field with the place: a name, a day "2026-12-27", a month "2026-12", or a moment. */
  x: keyof Row & string;
  /** Names the first column of the table. @default "Month", "Day", "Time" or "Name" */
  xLabel?: string;
  /** What to draw from each row. Up to eight; more than four is hard to read. */
  series: readonly ChartSeries<Row>[];
  /** How the numbers read: `{ type: "currency", currency: "USD" }`. */
  format?: FormatValueOptions;
  /** The last period is not over, so it is drawn lighter and marked So Far. */
  unfinished?: boolean;
  /** The first place that is a forecast. From there on it is drawn dashed. */
  forecastFrom?: ChartX;
}

function toNumber(value: unknown): number | null {
  // Missing is not zero: it leaves a gap.
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

const idOf = (x: ChartX) => (x instanceof Date ? x.toISOString() : String(x));

export function buildModel<Row>(
  props: ChartDataProps<Row>,
  kind: ChartModel["kind"],
  settings: FormatSettings,
): ChartModel {
  const { data, x, series, format = {}, unfinished, forecastFrom } = props;
  const words = wordsFor("chart", chartWords, settings);
  const axis = readAxis(
    data.map((row) => row[x] as ChartX),
    settings,
  );
  let forecast = false;
  const rows = data.map((row, i): ModelRow => {
    const place = row[x] as ChartX;
    if (forecastFrom !== undefined && idOf(place) === idOf(forecastFrom)) forecast = true;
    return {
      id: idOf(place),
      x: place,
      label: axis.long(place),
      spoken: axis.spoken(place),
      values: Object.fromEntries(series.map((each) => [each.key, toNumber(row[each.key])])),
      state: forecast ? "forecast" : unfinished && i === data.length - 1 ? "so-far" : undefined,
    };
  });
  return {
    label: props.label ?? "",
    xLabel: props.xLabel ?? (axis.kind === "time" ? words[axis.grain] : words.name),
    // Bars over time are read as a trend, like a line.
    kind: kind === "ranking" && axis.kind === "time" ? "trend" : kind,
    series: series.map((each, i) => ({
      key: each.key,
      name: each.name ?? each.key,
      color: each.color ?? colorAt(i),
      mark: each.mark,
    })),
    rows,
    axis,
    format,
  };
}

/** A model for charts by name that Vera draws herself, from rows that are already worked out. */
export function drawnModel(
  parts: {
    label?: string;
    xLabel?: string;
    series: readonly (Omit<ModelSeries, "color"> & { color?: ChartColor })[];
    rows: readonly {
      id: string;
      label: string;
      values: Record<string, number | null>;
      texts?: ModelRow["texts"];
      state?: ModelRow["state"];
    }[];
    format?: FormatValueOptions;
    takeaway: string | null;
  },
  settings: FormatSettings,
): ChartModel {
  return {
    label: parts.label ?? "",
    xLabel: parts.xLabel ?? wordsFor("chart", chartWords, settings).name,
    kind: "ranking",
    series: parts.series.map((each, i) => ({ color: colorAt(i), ...each })),
    rows: parts.rows.map((row) => ({ ...row, x: row.label, spoken: row.label })),
    axis: readAxis([], settings),
    format: parts.format ?? {},
    takeaway: parts.takeaway,
  };
}

/** The change between two values, in words: "up 14.6%", or in points for percentages. */
export function describeChange(
  from: number,
  to: number,
  format: FormatValueOptions,
  settings: FormatSettings,
): { text: string; direction: "up" | "down" | "level" } {
  const words = wordsFor("chart", chartWords, settings);
  const percent = format.type === "percent";
  const size = percent
    ? Math.abs(to - from) * 100
    : from === 0
      ? null
      : Math.abs((to - from) / from);
  if (size === null) {
    if (to === from) return { text: words.level, direction: "level" };
    const direction = to > from ? "up" : "down";
    return {
      text: words[direction](
        formatValue(Math.abs(to - from), { ...format, signed: false }, settings),
      ),
      direction,
    };
  }
  if (size < (percent ? 0.05 : 0.0005)) return { text: words.level, direction: "level" };
  const direction = to > from ? "up" : "down";
  const text = percent
    ? words.points(
        Number(size.toFixed(size < 10 ? 1 : 0)),
        formatValue(size, { decimals: size < 10 ? 1 : 0, locale: format.locale }, settings).replace(
          /[.,]0$/,
          "",
        ),
      )
    : formatValue(
        size,
        { type: "percent", decimals: size < 0.1 ? 1 : 0, locale: format.locale },
        settings,
      );
  return { text: words[direction](text.replace(/([.,])0(?=\D)/, "")), direction };
}

/** Every digit, for the tooltip and the table, but no ".00" when no value has cents. */
export function exactFormat(model: ChartModel): FormatValueOptions {
  const whole = model.rows.every((row) =>
    model.series.every((series) => Number.isInteger(row.values[series.key] ?? 0)),
  );
  return whole ? { ...model.format, decimals: 0 } : model.format;
}

/**
 * One sentence that says what the chart shows, so nobody has to work it out: "Up 14% since
 * January, highest in October at $472m." Leaves out periods that are not final.
 */
export function describe(
  model: ChartModel,
  settings: FormatSettings,
  hidden: ReadonlySet<string> = new Set(),
): string | null {
  if (model.takeaway !== undefined) return model.takeaway;
  const series = model.series.filter((each) => !hidden.has(each.key));
  const rows = model.rows.filter((row) => row.state === undefined);
  const short = (value: number) =>
    formatValue(
      value,
      Math.abs(value) >= 100_000
        ? { ...model.format, compact: true, decimals: undefined }
        : // "95%" in a sentence, not "95.0%".
          model.format.type === "percent"
          ? { ...model.format, decimals: undefined }
          : model.format,
      settings,
    );
  const words = wordsFor("chart", chartWords, settings);
  const known = series
    .map((each) => ({
      ...each,
      points: rows.flatMap((row) => {
        const value = row.values[each.key];
        return value === null || value === undefined ? [] : [{ row, value }];
      }),
    }))
    .filter((each) => each.points.length > 0);
  const only = known[0];
  if (!only) return null;

  if (model.kind === "trend") {
    const spans = known
      .filter((each) => each.points.length > 1)
      .map((each) => {
        const first = each.points[0] as { row: ModelRow; value: number };
        const last = each.points.at(-1) as { row: ModelRow; value: number };
        return { ...each, first, last };
      });
    const one = spans[0];
    if (!one) return null;
    if (known.length === 1) {
      const change = describeChange(one.first.value, one.last.value, model.format, settings);
      const top = one.points.reduce((a, b) => (b.value > a.value ? b : a));
      const low = one.points.reduce((a, b) => (b.value < a.value ? b : a));
      const start =
        change.direction === "level"
          ? words.levelWith(one.first.row.spoken)
          : words.since(change.text, one.first.row.spoken);
      // The end point is already in "since", so point at the other extreme.
      const peak = change.direction === "down" && low !== one.last ? low : top;
      if (peak === one.last)
        return (peak === low ? words.nowLowest : words.nowHighest)(start, short(peak.value));
      const was = peak === low ? words.lowestWas : words.highestWas;
      return was(start, peak.row.spoken, short(peak.value));
    }
    const leader = spans.reduce((a, b) => (b.last.value > a.last.value ? b : a));
    const moves = spans
      .map((each) => ({
        each,
        size:
          model.format.type === "percent" || each.first.value === 0
            ? Math.abs(each.last.value - each.first.value)
            : Math.abs((each.last.value - each.first.value) / each.first.value),
      }))
      .sort((a, b) => b.size - a.size);
    const mover = moves[0]?.each ?? one;
    const change = describeChange(mover.first.value, mover.last.value, model.format, settings);
    const highest = short(leader.last.value);
    const start = mover.first.row.spoken;
    if (change.direction === "level") return words.highest(leader.name, highest);
    return mover === leader
      ? words.highestAndMoved(leader.name, highest, change.text, start)
      : `${words.highest(leader.name, highest)} ${words.movedMost(mover.name, change.text, start)}`;
  }

  if (known.length === 1) {
    if (only.points.length < 2) return null;
    const top = only.points.reduce((a, b) => (b.value > a.value ? b : a));
    const total = only.points.reduce((sum, point) => sum + point.value, 0);
    const adds =
      model.format.type !== "percent" && total > 0 && only.points.every((p) => p.value >= 0);
    const share = formatValue(
      top.value / total,
      { type: "percent", decimals: 0, locale: model.format.locale },
      settings,
    );
    if (model.kind === "share") return words.makesUp(top.row.spoken, share);
    return adds
      ? words.highestOfTotal(top.row.spoken, short(top.value), share)
      : words.highest(top.row.spoken, short(top.value));
  }
  const best = known
    .flatMap((each) => each.points.map((point) => ({ ...point, name: each.name })))
    .reduce((a, b) => (b.value > a.value ? b : a));
  return words.highestInPlace(best.name, best.row.spoken, short(best.value));
}
