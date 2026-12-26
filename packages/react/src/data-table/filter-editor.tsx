import { type ReactElement, useMemo } from "react";
import { DatePicker } from "../date-picker/date-picker";
import { Field } from "../field/field";
import { resolveLocale } from "../lib/locale";
import { useWords } from "../lib/use-words";
import { NumberInput } from "../number-input/number-input";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Select } from "../select/select";
import { SelectList } from "../select-panel/select-list";
import { Tag } from "../tag/tag";
import { TextInput } from "../text-input/text-input";
import type { AnyTable } from "./context";
import { filterKind, needsNoValue, operatorsOf, questionOf, startValue } from "./filters";
import { listOption } from "./options";
import { PERIOD_WORDS, PERIODS } from "./periods";
import type {
  DataTableColumn,
  FilterOperator,
  FilterPreset,
  FilterValue,
  TableFilter,
} from "./types";
import { labelFor, typeOf } from "./values";
import { filterWords } from "./words";

type Ends = [string | number | null, string | number | null];

/** "2026-12-27" as a date the calendar can show, and back. Days have no time zone. */
const toDate = (day: unknown): Date | null => {
  const [y, m, d] = String(day ?? "")
    .split("-")
    .map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};
const fromDate = (date: Date | null): string | null =>
  date
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    : null;

const datePresets = (words: typeof filterWords): readonly FilterPreset[] => [
  { label: words.asTitle(words.today), operator: "during", value: "today" },
  { label: words.asTitle(words.thisWeek), operator: "during", value: "this-week" },
  { label: words.asTitle(words.thisMonth), operator: "during", value: "this-month" },
  { label: words.asTitle(words.lastMonth), operator: "during", value: "last-month" },
  { label: words.lastDaysTitle(7), operator: "last-days", value: 7 },
  { label: words.lastDaysTitle(30), operator: "last-days", value: 30 },
  { label: words.nextDaysTitle(7), operator: "next-days", value: 7 },
  { label: words.nextDaysTitle(30), operator: "next-days", value: 30 },
];

type Buttons = Partial<Record<FilterOperator, string>>;
const choiceButtons = (words: typeof filterWords): Buttons => ({
  "any-of": words.choiceIs,
  "none-of": words.choiceIsNot,
  empty: words.choiceEmpty,
  "not-empty": words.choiceFilled,
});
const tagButtons = (words: typeof filterWords): Buttons => ({
  "any-of": words.tagsAny,
  "all-of": words.tagsAll,
  "none-of": words.tagsNone,
  empty: words.tagsEmpty,
  "not-empty": words.tagsFilled,
});

/** Questions of the same shape can share an answer. */
const shapeOf = (operator: FilterOperator): string =>
  operator === "last-days" || operator === "next-days" || operator === "older-than"
    ? "days"
    : operator === "during" || operator === "between"
      ? operator
      : "one";

/** Keeps what people filled in when it still makes sense for the new question. */
function carryOver(from: FilterOperator, to: FilterOperator, value: FilterValue): FilterValue {
  if (needsNoValue(to)) return null;
  const [was, now] = [shapeOf(from), shapeOf(to)];
  if (was === now) return value;
  if (was === "one" && now === "between") return [value as string | number | null, null];
  if (was === "between" && now === "one") return (value as Ends | null)?.[0] ?? null;
  return startValue(to);
}

/** How a number box writes this column's numbers. */
export function inputFormat(
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  column: DataTableColumn<any>,
  usual: string | undefined,
): Intl.NumberFormatOptions | undefined {
  const type = typeOf(column);
  const currency = typeof column.currency === "string" ? column.currency : usual;
  if (type === "percent") return { style: "percent", maximumFractionDigits: 2 };
  return type === "money" && currency && typeof column.currency !== "function"
    ? { style: "currency", currency, currencyDisplay: "code" }
    : undefined;
}

/** The questions one column can answer, filled in with whatever fits its kind of value. */
export function FilterEditor({
  table,
  filter,
  onChange = table.setFilter,
}: {
  table: AnyTable;
  filter: TableFilter;
  /** Where the answer goes, for a filter inside a group. @default the table's own filters */
  onChange?: (filter: TableFilter) => void;
}): ReactElement | null {
  const words = useWords("filters", filterWords);
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  const column = table.column(filter.column) as DataTableColumn<any> | undefined;
  const kind = column ? filterKind(column) : "text";
  const counts = useMemo(
    () => (kind === "choice" ? table.countsFor(filter.column) : new Map<string, number>()),
    [kind, filter.column, table.countsFor],
  );
  if (!column) return null;
  const { operator, value } = filter;
  const set = (change: Partial<TableFilter>) => onChange({ ...filter, ...change });
  const type = typeOf(column);

  const offered = operatorsOf(column);

  if (kind === "custom") {
    // Its own small component, so a control people write can use hooks.
    const Control = column.filter?.control;
    return Control ? (
      <Control
        value={value}
        label={column.header}
        onValueChange={(next) => set({ operator: "custom", value: next })}
      />
    ) : null;
  }

  const given = column.filter?.presets?.filter((preset) => offered.includes(preset.operator));
  const presets =
    given ??
    (kind === "date"
      ? datePresets(words).filter((preset) => offered.includes(preset.operator))
      : []);
  const ready = presets.length > 0 && (
    <div className="flex flex-wrap gap-1.5 pb-1">
      {presets.map((preset) => (
        <Tag
          key={preset.label}
          selected={
            operator === preset.operator && JSON.stringify(value) === JSON.stringify(preset.value)
          }
          onClick={() => set({ operator: preset.operator, value: preset.value })}
        >
          {preset.label}
        </Tag>
      ))}
    </div>
  );

  const operators = offered.length > 1 && (
    <Select
      aria-label={words.howTo(column.header)}
      items={offered.map((each) => ({
        value: each,
        label: words.asQuestion(questionOf(each, words)),
      }))}
      value={operator}
      onValueChange={(next) => {
        const to = next as FilterOperator;
        set({ operator: to, value: carryOver(operator, to, value) });
      }}
    />
  );

  if (kind === "choice") {
    const options = column.options
      ? column.options.map((option) => listOption(column, option.value, table.settings))
      : type === "boolean"
        ? ["true", "false"].map((each) => ({
            value: each,
            label: labelFor(column, each, table.settings),
          }))
        : [...new Set([...counts.keys(), ...((value as readonly string[] | null) ?? [])])]
            .map((each) => listOption(column, each, table.settings))
            .sort((a, b) =>
              a.label.localeCompare(b.label, resolveLocale(table.settings.locale), {
                numeric: true,
              }),
            );
    const none = needsNoValue(operator);
    return (
      <div className="flex flex-col gap-3">
        {ready}
        {offered.length > 1 && (
          <SegmentedControl
            size="sm"
            fullWidth
            aria-label={words.howTo(column.header)}
            options={offered.map((each) => ({
              value: each,
              label: (type === "tags" ? tagButtons : choiceButtons)(words)[each] ?? each,
            }))}
            value={operator}
            onValueChange={(next) =>
              set({
                operator: next as FilterOperator,
                value: needsNoValue(next as FilterOperator) ? null : (value ?? []),
              })
            }
          />
        )}
        {!none && (
          <SelectList
            label={column.header}
            items={options.map((option) => ({
              ...option,
              count:
                table.options.server && counts.size === 0
                  ? undefined
                  : (counts.get(option.value) ?? 0),
            }))}
            value={(value as readonly string[] | null) ?? []}
            onValueChange={(next) => set({ value: next })}
            className="-mx-4 border-t border-listbox-border"
          />
        )}
      </div>
    );
  }

  if (needsNoValue(operator))
    return (
      <div className="flex flex-col gap-2">
        {ready}
        {operators}
      </div>
    );

  if (kind === "text") {
    return (
      <div className="flex flex-col gap-2">
        {ready}
        {operators}
        <TextInput
          aria-label={column.header}
          value={String(value ?? "")}
          onChange={(event) => set({ value: event.currentTarget.value })}
          clearable
        />
      </div>
    );
  }

  const ends: Ends = Array.isArray(value) ? [value[0] ?? null, value[1] ?? null] : [null, null];
  const setEnd = (i: 0 | 1, next: string | number | null) =>
    set({ value: i === 0 ? [next, ends[1]] : [ends[0], next] });

  if (kind === "number") {
    const format = inputFormat(column, table.settings.currency);
    const input = (
      now: string | number | null,
      change: (next: number | null) => void,
      label: string,
    ) => (
      <NumberInput
        aria-label={label}
        value={now === null || now === "" ? null : Number(now)}
        onValueChange={change}
        format={format}
        suffix={type === "progress" ? "%" : undefined}
        steppers={false}
      />
    );
    return (
      <div className="flex flex-col gap-2">
        {ready}
        {operators}
        {operator === "between" ? (
          <div className="grid grid-cols-2 gap-2">
            <Field label={words.from}>
              {input(ends[0], (next) => setEnd(0, next), words.from)}
            </Field>
            <Field label={words.to}>{input(ends[1], (next) => setEnd(1, next), words.to)}</Field>
          </div>
        ) : (
          input(value as string | number | null, (next) => set({ value: next }), column.header)
        )}
      </div>
    );
  }

  const { locale } = table.settings;
  return (
    <div className="flex flex-col gap-2">
      {ready}
      {operators}
      {operator === "between" ? (
        <div className="flex flex-col gap-2">
          <Field label={words.from}>
            <DatePicker
              locale={locale}
              value={toDate(ends[0])}
              onValueChange={(date) => setEnd(0, fromDate(date))}
            />
          </Field>
          <Field label={words.to}>
            <DatePicker
              locale={locale}
              value={toDate(ends[1])}
              onValueChange={(date) => setEnd(1, fromDate(date))}
            />
          </Field>
        </div>
      ) : operator === "during" ? (
        <Select
          aria-label={words.period}
          items={PERIODS.map((period) => ({
            value: period,
            label: words.asTitle(words[PERIOD_WORDS[period]]),
          }))}
          value={String(value ?? "")}
          onValueChange={(next) => set({ value: next as string })}
        />
      ) : shapeOf(operator) === "days" ? (
        <NumberInput
          aria-label={words.days}
          value={value === null ? null : Number(value)}
          onValueChange={(next) => set({ value: next })}
          min={1}
          max={3650}
          suffix={words.daysUnit}
        />
      ) : (
        <DatePicker
          aria-label={column.header}
          locale={locale}
          value={toDate(value)}
          onValueChange={(date) => set({ value: fromDate(date) })}
        />
      )}
    </div>
  );
}
