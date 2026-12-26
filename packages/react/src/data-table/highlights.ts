import {
  Circle,
  Diamond,
  Drop,
  Fire,
  Flag,
  Heart,
  Hexagon,
  Leaf,
  Star,
  Sun,
} from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import type { FormatSettings } from "../formatted-value/format-provider";
import type { IconComponent } from "../icon/icon";
import { type Tone, toneIcons } from "../lib/tones";
import { wordsFor } from "../lib/words";
import { type TagColor, tagColorFor } from "../tag/tag";
import { describeFilter, isComplete, testFor } from "./filters";
import type {
  ColorRule,
  DataTableColumn,
  HighlightRule,
  RuleColor,
  RuleTest,
  TableFilter,
  TableRule,
  TableStanding,
} from "./types";
import { choicesOf, isNumeric, labelFor, sortValueOf, typeOf } from "./values";
import { colorRuleWords, filterWords } from "./words";

/** Why a row or a cell is colored. */
export interface Highlight {
  label: string;
  tone: RuleColor;
  look?: "fill" | "text";
  icon?: IconComponent;
}

export interface CellHighlight {
  mark?: Highlight;
  /** Shading, from 0 to 1. */
  shade?: { tone: RuleColor; strength: number };
  /** A bar under the value, as parts of the cell's width. */
  bar?: { tone: RuleColor; from: number; size: number };
  arrow?: { way: "up" | "level" | "down"; tone: Tone };
}

export interface RowHighlights {
  row?: Highlight;
  cells?: Readonly<Record<string, CellHighlight>>;
}

/** Every plain color has a shape of its own, so nobody has to tell the colors apart. */
export const COLOR_ICONS: Record<TagColor, IconComponent> = {
  gray: Circle,
  blue: Drop,
  teal: Hexagon,
  green: Leaf,
  lime: Star,
  yellow: Sun,
  orange: Fire,
  red: Flag,
  magenta: Heart,
  purple: Diamond,
};
export const PLAIN_COLORS = Object.keys(COLOR_ICONS) as TagColor[];

export const ruleIcon = (tone: RuleColor): IconComponent =>
  tone in COLOR_ICONS ? COLOR_ICONS[tone as TagColor] : toneIcons[tone as Tone];

/** A rule's colors, for `bg-(--rule)`, `text-(--rule-mark)` and the like. */
export const ruleVars = (tone: RuleColor): CSSProperties =>
  ({
    "--rule": `var(--vera-rule-${tone}-background)`,
    "--rule-shade": `var(--vera-rule-${tone}-shade)`,
    "--rule-mark": `var(--vera-rule-${tone}-marker)`,
    "--rule-text": `var(--vera-rule-${tone}-text)`,
  }) as CSSProperties;

const isStanding = (test: RuleTest): test is TableStanding => "stands" in test;
const isSeveral = (test: RuleTest): test is Exclude<RuleTest, TableStanding | TableFilter> =>
  "filters" in test;

/** Works out where a value must stand, once for all rows. */
function standingFor<Row>(
  column: DataTableColumn<Row>,
  { stands, count = 10, percent }: TableStanding,
  rows: readonly Row[],
): (row: Row) => boolean {
  if (stands === "repeated" || stands === "once") {
    const seen = new Map<string, number>();
    const key = (value: string) => value.trim().toLowerCase();
    for (const row of rows)
      for (const value of choicesOf(column, row))
        seen.set(key(value), (seen.get(key(value)) ?? 0) + 1);
    return (row) =>
      choicesOf(column, row).some((value) => {
        const times = seen.get(key(value)) ?? 1;
        return stands === "once" ? times === 1 : times > 1;
      });
  }
  const read = (row: Row): number | undefined => {
    const value = sortValueOf(column, row);
    return typeof value === "number" ? value : undefined;
  };
  const values = rows.flatMap((row) => read(row) ?? []);
  if (values.length === 0) return () => false;
  if (stands === "above-average" || stands === "below-average") {
    const average = values.reduce((sum, each) => sum + each, 0) / values.length;
    const above = stands === "above-average";
    return (row) => {
      const value = read(row);
      return value !== undefined && (above ? value > average : value < average);
    };
  }
  const most = stands === "highest";
  values.sort((a, b) => (most ? b - a : a - b));
  const take = Math.max(1, percent ? Math.round((values.length * count) / 100) : count);
  // Everyone who shares the last place is in.
  const edge = values[Math.min(take, values.length) - 1] as number;
  return (row) => {
    const value = read(row);
    return value !== undefined && (most ? value >= edge : value <= edge);
  };
}

/** The lowest and highest of a column, for shading and bars. */
function rangeOf<Row>(column: DataTableColumn<Row>, rows: readonly Row[]): [number, number] | null {
  let low = Number.POSITIVE_INFINITY;
  let high = Number.NEGATIVE_INFINITY;
  for (const row of rows) {
    const value = sortValueOf(column, row);
    if (typeof value !== "number") continue;
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  return low <= high ? [low, high] : null;
}

const toPart = (value: number, low: number, high: number): number =>
  high === low ? 1 : Math.min(1, Math.max(0, (value - low) / (high - low)));

/**
 * A color for every value in a column: the one its option has, or one from its name. Up to ten
 * values never share a color.
 */
export function valueColors<Row>(
  column: DataTableColumn<Row>,
  rows: readonly Row[],
): ReadonlyMap<string, RuleColor> {
  const values = new Set(column.options?.map((option) => option.value));
  for (const row of rows) for (const value of choicesOf(column, row)) values.add(value);
  const colors = new Map<string, RuleColor>();
  const free = new Set(PLAIN_COLORS);
  for (const value of [...values].sort()) {
    const tone = column.options?.find((option) => option.value === value)?.tone;
    const first = tagColorFor(labelFor(column, value));
    if (free.size === 0) for (const color of PLAIN_COLORS) free.add(color);
    const plain = free.has(first) ? first : ([...free][0] as TagColor);
    if (!tone) free.delete(plain);
    colors.set(value, tone ?? plain);
  }
  return colors;
}

/** False while people are still filling a rule in, so a half-made one colors nothing. */
export function isRuleComplete(rule: TableRule): boolean {
  if (!("when" in rule)) return true;
  const { when } = rule;
  if (isStanding(when)) return true;
  if (isSeveral(when)) return when.filters.some(isComplete);
  return isComplete(when);
}

type Paint<Row> = (
  row: Row,
  found: { row?: Highlight; cells: Record<string, CellHighlight> },
) => void;

/**
 * Builds the rules once. The first rule that is true wins, for the row and for each cell.
 * `rows` are all the rows there are, so colors stay the same while people search.
 */
export function highlighter<Row>(
  rules: readonly (HighlightRule<Row> | TableRule)[],
  columns: readonly DataTableColumn<Row>[],
  settings: FormatSettings,
  rows: readonly Row[],
): ((row: Row) => RowHighlights | undefined) | null {
  const columnOf = (id: string) => columns.find((each) => each.id === id);

  const testOf = (when: ((row: Row) => boolean) | RuleTest): ((row: Row) => boolean) | null => {
    if (typeof when === "function") return when;
    if (isSeveral(when)) {
      const parts = when.filters.filter(isComplete).flatMap((each) => testOf(each) ?? []);
      if (parts.length === 0) return null;
      return when.match === "any"
        ? (row) => parts.some((test) => test(row))
        : (row) => parts.every((test) => test(row));
    }
    const column = columnOf(when.column);
    if (!column) return null;
    if (isStanding(when)) return standingFor(column, when, rows);
    return isComplete(when) ? testFor(column, when, settings) : null;
  };

  const paints = rules.flatMap((rule): Paint<Row>[] => {
    if ("off" in rule && rule.off) return [];
    if ("when" in rule) {
      const test = testOf(rule.when);
      const { column, tone, look, label } = rule;
      if (!test || (column !== undefined && !columnOf(column))) return [];
      const mark: Highlight = {
        tone,
        look,
        label: label || describeRule(rule as TableRule, columnOf, settings),
        icon: "icon" in rule ? rule.icon : undefined,
      };
      return [
        (row, found) => {
          const cell = column === undefined ? undefined : found.cells[column];
          // One background a cell: an earlier rule's shade keeps it.
          if (column === undefined ? found.row : cell?.mark || (cell?.shade && look !== "text"))
            return;
          if (!test(row)) return;
          if (column !== undefined) found.cells[column] = { ...found.cells[column], mark };
          else found.row = mark;
        },
      ];
    }
    const column = columnOf(rule.column);
    if (!column) return [];
    const { id } = column;
    const read = (row: Row) => {
      const value = sortValueOf(column, row);
      return typeof value === "number" ? value : null;
    };
    switch (rule.show) {
      case "shade": {
        const range = rangeOf(column, rows);
        if (!range) return [];
        const [low, high] = [rule.min ?? range[0], rule.max ?? range[1]];
        const { tone, lowTone } = rule;
        return [
          (row, found) => {
            const value = read(row);
            const cell = found.cells[id];
            if (value === null || cell?.shade || (cell?.mark && cell.mark.look !== "text")) return;
            const part = toPart(value, low, high);
            const shade = !lowTone
              ? { tone, strength: part }
              : part < 0.5
                ? { tone: lowTone, strength: 1 - part * 2 }
                : { tone, strength: part * 2 - 1 };
            found.cells[id] = { ...found.cells[id], shade };
          },
        ];
      }
      case "bars": {
        const range = rangeOf(column, rows);
        if (!range) return [];
        const low = rule.min ?? Math.min(0, range[0]);
        const high = rule.max ?? Math.max(0, range[1]);
        const zero = toPart(Math.min(Math.max(0, low), high), low, high);
        const { tone, lowTone = "danger" } = rule;
        return [
          (row, found) => {
            const value = read(row);
            if (value === null || found.cells[id]?.bar) return;
            const at = toPart(value, low, high);
            found.cells[id] = {
              ...found.cells[id],
              bar: {
                tone: value < 0 ? lowTone : tone,
                from: Math.min(at, zero),
                size: Math.abs(at - zero),
              },
            };
          },
        ];
      }
      case "arrows": {
        const { high, low, better = "higher" } = rule;
        const good = better === "higher" ? "up" : "down";
        return [
          (row, found) => {
            const value = read(row);
            if (value === null || found.cells[id]?.arrow) return;
            const way = value >= high ? "up" : value <= low ? "down" : "level";
            const tone = way === "level" ? "neutral" : way === good ? "success" : "danger";
            found.cells[id] = { ...found.cells[id], arrow: { way, tone } };
          },
        ];
      }
      case "values": {
        const whole = rule.row;
        const colors = valueColors(column, rows);
        return [
          (row, found) => {
            const value = choicesOf(column, row)[0];
            if (
              value === undefined ||
              (whole ? found.row : found.cells[id]?.mark || found.cells[id]?.shade)
            )
              return;
            const mark = {
              label: labelFor(column, value, settings),
              tone: colors.get(value) ?? ("gray" as const),
            };
            if (whole) found.row = mark;
            else found.cells[id] = { ...found.cells[id], mark };
          },
        ];
      }
      default:
        return [];
    }
  });
  if (paints.length === 0) return null;
  return (row) => {
    const found: Parameters<Paint<Row>>[1] = { cells: {} };
    for (const paint of paints) paint(row, found);
    return found.row || Object.keys(found.cells).length > 0 ? found : undefined;
  };
}

/** A rule in a few words, for when people have not named it: "Highest 10 by Amount". */
export function describeRule<Row>(
  rule: TableRule | ColorRule,
  columnOf: (id: string) => DataTableColumn<Row> | undefined,
  settings: FormatSettings = {},
): string {
  const words = wordsFor("colorRules", colorRuleWords, settings);
  const nameOf = (id: string) => columnOf(id)?.header ?? "";
  switch (rule.show) {
    case "shade":
      return words.shadeOf(nameOf(rule.column));
    case "bars":
      return words.barsOf(nameOf(rule.column));
    case "arrows":
      return words.arrowsOf(nameOf(rule.column));
    case "values":
      return words.valuesOf(nameOf(rule.column));
  }
  const { when } = rule;
  if (isStanding(when)) {
    const name = nameOf(when.column);
    const { stands, count = 10, percent } = when;
    const many = `${count}${percent ? "%" : ""}`;
    if (stands === "highest") return words.highestOf(many, name);
    if (stands === "lowest") return words.lowestOf(many, name);
    if (stands === "repeated") return words.repeatedOf(name);
    if (stands === "once") return words.onceOf(name);
    return stands === "above-average" ? words.aboveAverageOf(name) : words.belowAverageOf(name);
  }
  const one = (filter: TableFilter) => {
    const column = columnOf(filter.column);
    return column ? describeFilter(column, filter, settings).filter(Boolean).join(" ") : "";
  };
  const { or, and } = wordsFor("filters", filterWords, settings);
  const text = isSeveral(when)
    ? when.filters.map(one).join(` ${when.match === "any" ? or : and} `)
    : one(when);
  return words.matchOf(text);
}

/** The kinds of rule a column can have. */
export type RuleKind = "match" | TableStanding["stands"] | "shade" | "bars" | "arrows" | "values";

export function kindsFor<Row>(column: DataTableColumn<Row>): RuleKind[] {
  const type = typeOf(column);
  const measured = isNumeric(column) || type === "date";
  return [
    "match",
    ...(measured
      ? (["highest", "lowest", "above-average", "below-average"] as const)
      : (["values"] as const)),
    ...(type === "boolean" ? [] : (["repeated", "once"] as const)),
    ...(measured ? (["shade"] as const) : []),
    ...(isNumeric(column) ? (["bars", "arrows"] as const) : []),
  ];
}
