import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  PaintBucket,
  Plus,
  Prohibit,
  Trash,
} from "@phosphor-icons/react";
import { type ReactElement, useEffect, useId, useRef, useState } from "react";
import { Button } from "../button/button";
import { Field } from "../field/field";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { MenuItem, MenuSeparator } from "../menu/menu";
import { OverflowMenu } from "../menu-button/menu-button";
import { NumberInput } from "../number-input/number-input";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Select } from "../select/select";
import { Switch } from "../switch/switch";
import type { TagColor } from "../tag/tag";
import { TextInput } from "../text-input/text-input";
import { type AnyTable, useTableContext } from "./context";
import { fullHeader } from "./export";
import { FilterEditor, inputFormat } from "./filter-editor";
import { blankFilter, isFilterable } from "./filters";
import { RuleSwatch } from "./highlight-key";
import {
  describeRule,
  isRuleComplete,
  kindsFor,
  PLAIN_COLORS,
  type RuleKind,
  ruleIcon,
  ruleVars,
} from "./highlights";
import { totalsOf } from "./summary";
import type { ColorRule, RuleColor, TableRule } from "./types";
import { colorRuleWords } from "./words";

export interface ColorRulesProps {
  /** @default "Color Rules" */
  label?: string;
  /** Only the icon, for a crowded toolbar. The label is then a tooltip. */
  iconOnly?: boolean;
  table?: AnyTable;
}

/** The word for each kind of rule, as one of `colorRuleWords`. */
const KIND_WORDS = {
  match: "match",
  highest: "highest",
  lowest: "lowest",
  "above-average": "aboveAverage",
  "below-average": "belowAverage",
  repeated: "repeated",
  once: "once",
  shade: "shade",
  bars: "bars",
  arrows: "arrows",
  values: "values",
} as const satisfies Record<RuleKind, keyof typeof colorRuleWords>;

const kindOf = (rule: TableRule): RuleKind => {
  if (!("when" in rule)) return rule.show;
  return "stands" in rule.when ? rule.when.stands : "match";
};
/** The column a rule looks at. */
const columnOf = (rule: TableRule): string => {
  if (!("when" in rule)) return rule.column;
  const { when } = rule;
  return "filters" in when ? (when.filters[0]?.column ?? "") : when.column;
};

/**
 * Colors people choose for themselves: rows and cells that match, the highest and lowest,
 * repeats, shading, bars and arrows. The table follows at once, and the rules are part of the
 * view, so Saved Views and links keep them. Add a HighlightKey to say what the colors mean.
 */
export function ColorRules({
  label: ownLabel,
  iconOnly = false,
  table: given,
}: ColorRulesProps): ReactElement {
  const table = useTableContext(given, "ColorRules");
  const words = useWords("colorRules", colorRuleWords);
  const label = ownLabel ?? words.label;
  const { rules } = table.view;
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const newId = useId();
  const made = useRef(0);
  const panel = useRef<HTMLDivElement>(null);
  const columns = table.columns.filter(isFilterable);
  const active = rules.filter((rule) => !rule.off && isRuleComplete(rule)).length;
  const rule = rules.find((each) => each.id === editing);

  const save = (next: readonly TableRule[]) => table.setView({ rules: next });
  const change = (next: TableRule) =>
    save(rules.map((each) => (each.id === next.id ? next : each)));
  const nameOf = (each: TableRule) =>
    each.label ||
    (isRuleComplete(each) ? describeRule(each, table.column, table.settings) : words.newRule);
  const freshId = () => {
    let id = "";
    do id = `${newId}${++made.current}`;
    while (rules.some((each) => each.id === id));
    return id;
  };

  // Moving between the list and a rule keeps focus inside the panel.
  const shown = useRef<string | null>(null);
  useEffect(() => {
    if (!open || shown.current === editing) return;
    const from = shown.current;
    shown.current = editing;
    const box = panel.current;
    const target = editing
      ? box?.querySelector<HTMLElement>("[role=combobox],button[aria-haspopup]")
      : box?.querySelector<HTMLElement>(`[data-rule="${CSS.escape(from ?? "")}"]`);
    (target ?? box?.querySelector<HTMLElement>("[data-add]"))?.focus();
  }, [editing, open]);

  /** Back to the list. A rule nobody finished is let go. */
  const back = () => {
    if (rule && !isRuleComplete(rule)) save(rules.filter((each) => each !== rule));
    setEditing(null);
  };
  const add = () => {
    const column =
      columns.find((each) => kindsFor(each).includes("shade")) ?? columns[0] ?? table.columns[0];
    if (!column) return;
    const id = freshId();
    // First in the list, so the colors show even where an older rule fits too.
    save([{ id, tone: "yellow", when: blankFilter(column), column: column.id }, ...rules]);
    setEditing(id);
  };
  const move = (from: number, by: -1 | 1) => {
    const next = [...rules];
    const [mine] = next.splice(from, 1);
    if (!mine) return;
    next.splice(from + by, 0, mine);
    save(next);
    announce(words.moved(nameOf(mine), from + by + 1, rules.length));
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) shown.current = editing;
        else back();
      }}
    >
      <PopoverTrigger
        render={
          iconOnly ? (
            <Button
              variant="ghost"
              iconOnly
              {...hint(label)}
              aria-label={active ? words.active(label, active) : label}
            />
          ) : (
            <Button
              variant="ghost"
              startIcon={<Icon icon={PaintBucket} />}
              count={active || undefined}
            />
          )
        }
      >
        {iconOnly ? <Icon icon={PaintBucket} /> : label}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        title={rule ? words.rule : label}
        footer={
          rule ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  save(rules.filter((each) => each !== rule));
                  setEditing(null);
                  announce(words.removed);
                }}
              >
                {words.remove}
              </Button>
              <Button size="sm" onClick={back}>
                {words.done}
              </Button>
            </>
          ) : undefined
        }
      >
        <div ref={panel}>
          {rule ? (
            <RuleEditor
              key={rule.id}
              table={table}
              rule={rule}
              name={nameOf(rule)}
              onChange={change}
              onBack={back}
            />
          ) : (
            <div className="flex flex-col gap-2 pt-1">
              {rules.length === 0 && <p className="m-0 text-popover-text">{words.empty}</p>}
              {rules.length > 0 && (
                <ul aria-label={words.yourRules} className="-mx-2 flex flex-col">
                  {rules.map((each, i) => {
                    const name = nameOf(each);
                    return (
                      <li key={each.id} className="flex items-center gap-1 pe-1">
                        <button
                          type="button"
                          data-rule={each.id}
                          onClick={() => setEditing(each.id)}
                          className={cn(
                            "flex h-control-lg min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-control px-2 text-start outline-none",
                            "hover:bg-menu-item-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                          )}
                        >
                          <span className="flex w-10 shrink-0 justify-center">
                            <RuleSwatch rule={each} className={cn(each.off && "opacity-40")} />
                          </span>
                          <span
                            {...hint(name, { whenCut: true })}
                            className={cn(
                              "truncate text-text-primary",
                              each.off && "text-text-muted",
                            )}
                          >
                            {name}
                          </span>
                        </button>
                        <Switch
                          size="sm"
                          aria-label={words.use(name)}
                          checked={!each.off}
                          onCheckedChange={(on) => change({ ...each, off: on ? undefined : true })}
                        />
                        <OverflowMenu label={words.actionsFor(name)} size="sm" align="end">
                          <MenuItem
                            icon={<Icon icon={ArrowUp} />}
                            disabled={i === 0}
                            closeOnClick={false}
                            onClick={() => move(i, -1)}
                          >
                            {words.moveUp}
                          </MenuItem>
                          <MenuItem
                            icon={<Icon icon={ArrowDown} />}
                            disabled={i === rules.length - 1}
                            closeOnClick={false}
                            onClick={() => move(i, 1)}
                          >
                            {words.moveDown}
                          </MenuItem>
                          <MenuItem
                            icon={<Icon icon={Copy} />}
                            onClick={() => {
                              const next = [...rules];
                              next.splice(i + 1, 0, { ...each, id: freshId() });
                              save(next);
                            }}
                          >
                            {words.duplicate}
                          </MenuItem>
                          <MenuSeparator />
                          <MenuItem
                            tone="danger"
                            icon={<Icon icon={Trash} />}
                            onClick={() => {
                              save(rules.filter((other) => other !== each));
                              announce(words.ruleRemoved(name));
                            }}
                          >
                            {words.remove}
                          </MenuItem>
                        </OverflowMenu>
                      </li>
                    );
                  })}
                </ul>
              )}
              {rules.length > 1 && (
                <p className="m-0 type-helper-01 text-text-muted">{words.order}</p>
              )}
              <Button
                data-add=""
                variant="secondary"
                size="sm"
                startIcon={<Icon icon={Plus} />}
                onClick={add}
                className="self-start"
              >
                {words.add}
              </Button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Everything about one rule. Only what the kind of rule needs is asked. */
function RuleEditor({
  table,
  rule,
  name,
  onChange,
  onBack,
}: {
  table: AnyTable;
  rule: TableRule;
  name: string;
  onChange: (rule: TableRule) => void;
  onBack: () => void;
}): ReactElement {
  const words = useWords("colorRules", colorRuleWords);
  const kind = kindOf(rule);
  const id = columnOf(rule);
  const column = table.column(id);
  const { id: ruleId, label, off } = rule;
  const common = { id: ruleId, label, off };
  const color = "when" in rule ? rule : null;
  const tone: RuleColor = "tone" in rule ? rule.tone : "yellow";
  const whole = color ? color.column === undefined : rule.show === "values" && rule.row;

  /** Starts a kind of rule over, keeping the color and whatever else still fits. */
  const start = (next: RuleKind, on: string) => {
    const target = table.column(on);
    if (!target) return;
    const place = whole ? {} : { column: on };
    switch (next) {
      case "match":
        onChange({ ...common, tone, ...place, when: blankFilter(target) });
        break;
      case "shade":
      case "bars":
        onChange({ ...common, show: next, column: on, tone: tone === "yellow" ? "blue" : tone });
        break;
      case "arrows": {
        // The middle is a fair place to start from.
        const { average } = totalsOf(target, table.matchedRows);
        const at = Number((average ?? 0).toPrecision(2));
        onChange({ ...common, show: "arrows", column: on, high: at, low: at / 2 });
        break;
      }
      case "values":
        onChange({ ...common, show: "values", column: on, row: whole || undefined });
        break;
      default:
        onChange({ ...common, tone, ...place, when: { column: on, stands: next, count: 10 } });
    }
  };

  const { when } = color ?? {};
  const standing = when && "stands" in when ? when : null;
  const filter = when && "operator" in when ? when : null;
  const setColor = (next: Partial<ColorRule>) =>
    color && onChange({ ...color, ...next } as TableRule);

  return (
    <div className="flex flex-col gap-4 pt-1">
      <Button
        variant="ghost"
        size="sm"
        startIcon={<Icon icon={ArrowLeft} />}
        onClick={onBack}
        className="-ms-2 self-start"
      >
        {words.allRules}
      </Button>
      <Field label={words.column}>
        <Select
          items={table.columns
            .filter(isFilterable)
            .map((each) => ({ value: each.id, label: fullHeader(each) }))}
          value={id}
          onValueChange={(next) => {
            const target = table.column(String(next));
            if (target)
              start(
                kind !== "match" && kindsFor(target).includes(kind) ? kind : "match",
                target.id,
              );
          }}
        />
      </Field>
      <Field label={words.kind}>
        <Select
          items={(column ? kindsFor(column) : []).map((each) => ({
            value: each,
            label: words[KIND_WORDS[each]],
          }))}
          value={kind}
          onValueChange={(next) => start(next as RuleKind, id)}
        />
      </Field>
      {filter && (
        <FilterEditor table={table} filter={filter} onChange={(next) => setColor({ when: next })} />
      )}
      {standing && (kind === "highest" || kind === "lowest") && (
        <div className="grid grid-cols-2 items-end gap-2">
          <Field label={words.howMany}>
            <NumberInput
              min={1}
              max={standing.percent ? 100 : undefined}
              value={standing.count ?? 10}
              onValueChange={(count) => setColor({ when: { ...standing, count: count ?? 1 } })}
            />
          </Field>
          <SegmentedControl
            aria-label={words.countBy}
            fullWidth
            options={[
              {
                value: "rows",
                label: words.countRows(table.noun[1]),
              },
              { value: "percent", label: "%" },
            ]}
            value={standing.percent ? "percent" : "rows"}
            onValueChange={(next) =>
              setColor({ when: { ...standing, percent: next === "percent" || undefined } })
            }
          />
        </div>
      )}
      {rule.show === "arrows" && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Field label={words.upFrom}>
              <NumberInput
                steppers={false}
                format={column && inputFormat(column, table.settings.currency)}
                value={rule.high}
                onValueChange={(high) => high !== null && onChange({ ...rule, high })}
              />
            </Field>
            <Field label={words.downTo}>
              <NumberInput
                steppers={false}
                format={column && inputFormat(column, table.settings.currency)}
                value={rule.low}
                onValueChange={(low) => low !== null && onChange({ ...rule, low })}
              />
            </Field>
          </div>
          <Switch
            size="sm"
            label={words.lowerIsBetter}
            labelPosition="start"
            checked={rule.better === "lower"}
            onCheckedChange={(on) =>
              onChange({ ...rule, better: on ? ("lower" as const) : ("higher" as const) })
            }
          />
        </>
      )}
      {color && (
        <ColorPicker
          label={words.color}
          value={tone}
          onValueChange={(next) => setColor({ tone: next ?? tone })}
        />
      )}
      {(rule.show === "shade" || rule.show === "bars") && (
        <ColorPicker
          label={rule.show === "shade" ? words.highestColor : words.color}
          value={rule.tone}
          onValueChange={(next) => onChange({ ...rule, tone: next ?? rule.tone })}
        />
      )}
      {rule.show === "shade" && (
        <ColorPicker
          label={words.lowestColor}
          none={words.noColor}
          value={rule.lowTone ?? null}
          onValueChange={(next) => onChange({ ...rule, lowTone: next ?? undefined })}
        />
      )}
      {(color || rule.show === "values") && (
        <div className="flex flex-col gap-1.5">
          <span aria-hidden="true" className="type-label-01 text-popover-text">
            {words.whatToColor}
          </span>
          <SegmentedControl
            size="sm"
            fullWidth
            aria-label={words.whatToColor}
            options={[
              { value: "cell", label: words.cell },
              ...(color ? [{ value: "text", label: words.text }] : []),
              { value: "row", label: words.wholeRow },
            ]}
            value={whole ? "row" : color?.look === "text" ? "text" : "cell"}
            onValueChange={(next) => {
              if (rule.show === "values") onChange({ ...rule, row: next === "row" || undefined });
              else
                setColor({
                  column: next === "row" ? undefined : id,
                  look: next === "text" ? "text" : undefined,
                });
            }}
          />
        </div>
      )}
      <Field label={words.name} optional>
        <TextInput
          placeholder={name}
          value={label ?? ""}
          onChange={(event) => onChange({ ...rule, label: event.currentTarget.value || undefined })}
        />
      </Field>
    </div>
  );
}

/** Ten colors, each with its own shape. Arrow keys choose, as in any radio group. */
function ColorPicker({
  label,
  none,
  value,
  onValueChange,
}: {
  label: string;
  /** Adds a choice for no color at all. */
  none?: string;
  value: RuleColor | null;
  /** Null for no color, which only `none` offers. */
  onValueChange: (value: TagColor | null) => void;
}): ReactElement {
  const words = useWords("colorRules", colorRuleWords);
  const group = useId();
  const offered: (TagColor | null)[] = none ? [null, ...PLAIN_COLORS] : [...PLAIN_COLORS];
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
      <legend className="mb-1.5 p-0 type-label-01 text-popover-text">{label}</legend>
      <div className={cn("grid gap-1", none ? "grid-cols-6" : "grid-cols-5")}>
        {offered.map((color) => (
          <label
            key={color ?? "none"}
            {...hint(color ? words[color] : none)}
            style={color ? ruleVars(color) : undefined}
            className={cn(
              "relative flex h-7 cursor-pointer items-center justify-center rounded-control max-md:h-9",
              color ? "bg-(--rule) text-(--rule-mark)" : "border border-border-strong-01",
              "has-checked:outline-2 has-checked:outline-offset-1 has-checked:outline-interactive",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-focus",
            )}
          >
            <input
              type="radio"
              name={group}
              aria-label={color ? words[color] : none}
              checked={value === color}
              onChange={() => onValueChange(color)}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
            />
            <Icon
              icon={color ? ruleIcon(color) : Prohibit}
              size={14}
              weight={color ? "fill" : undefined}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
