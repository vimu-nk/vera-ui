import type { CSSProperties, ReactElement, ReactNode } from "react";
import { formatValue } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import type { Tone } from "../lib/tones";
import { useWords } from "../lib/use-words";
import { type AnyTable, useTableContext } from "./context";
import { describeRule, isRuleComplete, ruleVars, valueColors } from "./highlights";
import { ArrowMark, type shadeOf, ToneMark } from "./tone-mark";
import type { HighlightRule, TableRule } from "./types";
import { choicesOf, labelFor, numberFormat, typeOf } from "./values";
import { colorRuleWords } from "./words";

export interface HighlightKeyProps {
  table?: AnyTable;
  className?: string;
}

/** More values than this and the key would be longer than it is useful. */
const MOST_VALUES = 10;

/** What a rule looks like in the table, small enough for a list. */
export function RuleSwatch({
  rule,
  className,
}: {
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  rule: HighlightRule<any> | TableRule;
  className?: string;
}): ReactElement {
  const box = cn(
    "relative flex h-5 min-w-5 shrink-0 items-center justify-center rounded-control",
    className,
  );
  switch (rule.show) {
    case "shade":
      return (
        <span
          aria-hidden="true"
          style={shading(rule.lowTone, rule.tone)}
          className={cn(box, "w-10 border border-table-divider")}
        />
      );
    case "bars":
      return (
        <span
          aria-hidden="true"
          style={ruleVars(rule.tone)}
          className={cn(box, "flex-col items-start gap-[3px]")}
        >
          {["w-5", "w-3", "w-4"].map((width) => (
            <span key={width} className={cn("h-[3px] rounded-full bg-(--rule-mark)", width)} />
          ))}
        </span>
      );
    case "arrows": {
      const up: Tone = rule.better === "lower" ? "danger" : "success";
      return (
        <span aria-hidden="true" className={box}>
          <ArrowMark way="up" tone={up} />
          <ArrowMark way="down" tone={up === "success" ? "danger" : "success"} />
        </span>
      );
    }
    case "values":
      return (
        <span aria-hidden="true" className={cn(box, "gap-0.5")}>
          {(["blue", "green", "orange"] as const).map((tone) => (
            <span
              key={tone}
              style={ruleVars(tone)}
              className="h-4 w-1.5 rounded-[2px] bg-(--rule-mark)"
            />
          ))}
        </span>
      );
    default: {
      const { tone, look } = rule;
      return (
        <span
          aria-hidden="true"
          style={ruleVars(tone)}
          className={cn(box, look !== "text" && "bg-(--rule)")}
        >
          <ToneMark highlight={{ label: "", tone, icon: "icon" in rule ? rule.icon : undefined }} />
        </span>
      );
    }
  }
}

const shading = (
  low: Parameters<typeof shadeOf>[0] | undefined,
  high: Parameters<typeof shadeOf>[0],
): CSSProperties => {
  const from = low ? `var(--vera-rule-${low}-shade), transparent` : "transparent";
  return { backgroundImage: `linear-gradient(to right, ${from}, var(--vera-rule-${high}-shade))` };
};

/** Says what each color in the table means. Goes in the footer of a table with color rules. */
export function HighlightKey({ table: given, className }: HighlightKeyProps): ReactElement | null {
  const table = useTableContext(given, "HighlightKey");
  const words = useWords("colorRules", colorRuleWords);
  const rules = [
    ...table.view.rules.filter((rule) => !rule.off && isRuleComplete(rule)),
    ...(table.options.highlights ?? []),
  ];
  const shown = new Map<string, ReactNode>();
  const add = (label: string, content: ReactNode) => {
    // Two rules with one name are one thing to people.
    if (!shown.has(label)) shown.set(label, content);
  };
  for (const rule of rules) {
    const label = rule.label || describeRule(rule as TableRule, table.column, table.settings);
    if (rule.show === "values") {
      const column = table.column(rule.column);
      if (!column) continue;
      const colors = valueColors(column, table.allRows);
      const values = [...new Set(table.pageRows.flatMap((row) => choicesOf(column, row)))];
      if (values.length <= MOST_VALUES) {
        for (const value of values.sort()) {
          const name = labelFor(column, value, table.settings);
          add(
            name,
            <>
              <RuleSwatch
                rule={{
                  label: name,
                  tone: colors.get(value) ?? "gray",
                  when: () => true,
                }}
              />
              {name}
            </>,
          );
        }
        continue;
      }
    }
    if (rule.show === "arrows") {
      const good: Tone = rule.better === "lower" ? "danger" : "success";
      const bad: Tone = good === "success" ? "danger" : "success";
      const column = table.column(rule.column);
      const number = (value: number) =>
        !column
          ? value
          : typeOf(column) === "progress"
            ? `${value}%`
            : formatValue(value, numberFormat(column), table.settings);
      add(
        label,
        <>
          {label}
          <ArrowMark way="up" tone={good} />
          {words.from(String(number(rule.high)))}
          <ArrowMark way="down" tone={bad} />
          {words.to(String(number(rule.low)))}
        </>,
      );
      continue;
    }
    add(
      label,
      <>
        <RuleSwatch rule={rule} />
        {label}
      </>,
    );
  }
  if (shown.size === 0) return null;
  return (
    <ul
      aria-label={words.key}
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 type-label-01", className)}
    >
      {[...shown].map(([label, content]) => (
        <li key={label} className="flex items-center gap-1.5">
          {content}
        </li>
      ))}
    </ul>
  );
}
