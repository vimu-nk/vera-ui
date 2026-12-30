import { ArrowRight, CheckCircle, MinusCircle } from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { useWords } from "../lib/use-words";
import { SectionMessage } from "../section-message/section-message";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Select } from "../select/select";
import { Switch } from "../switch/switch";
import { type ColumnMap, type DateOrder, dateOrderOf, type ImportField, usualOrder } from "./model";
import { importStepsWords } from "./words";

const NOTHING = "-";

/** Each column of the file with a few of its values, and the field it goes to. */
export function MatchStep({
  names,
  samples,
  map,
  fields,
  missing,
  orders,
  named,
  onNamedChange,
  onOrderChange,
  onMapChange,
}: {
  names: readonly string[];
  samples: readonly (readonly string[])[];
  map: ColumnMap;
  fields: readonly ImportField[];
  missing: readonly ImportField[];
  orders: Readonly<Record<string, DateOrder>>;
  named: boolean;
  onNamedChange: (named: boolean) => void;
  onOrderChange: (field: string, order: DateOrder) => void;
  onMapChange: (column: number, field: string | null) => void;
}): ReactElement {
  const { locale } = useFormat();
  const words = useWords("importSteps", importStepsWords);
  return (
    <div className="@container flex min-w-0 max-w-[52rem] flex-col gap-4">
      {missing.length > 0 && (
        <SectionMessage tone="warning">
          {words.noColumn(missing.map((field) => field.label).join(", "), missing.length)}
        </SectionMessage>
      )}
      <ul className="m-0 list-none rounded-import border border-import-border bg-import-background p-0">
        {names.map((name, column) => {
          const id = map[column] ?? null;
          const field = fields.find((each) => each.id === id);
          const cells = samples[column] ?? [];
          const shown = [...new Set(cells.filter(Boolean))].slice(0, 3);
          const unsure = field?.type === "date" && !dateOrderOf(cells).sure;
          return (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: columns of a file only have a place
              key={column}
              className="grid grid-cols-1 items-center gap-x-4 gap-y-2 border-b border-import-divider px-4 py-3 last:border-b-0 @xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,16rem)]"
            >
              <div className="flex min-w-0 items-start gap-2">
                <Icon
                  icon={field ? CheckCircle : MinusCircle}
                  size="sm"
                  weight={field ? "fill" : "regular"}
                  className={
                    field
                      ? "h-lh shrink-0 type-body-compact-01 text-import-match"
                      : "h-lh shrink-0 type-body-compact-01 text-import-arrow"
                  }
                />
                <div className="min-w-0">
                  <div className="truncate type-body-compact-01 font-medium text-import-title">
                    {name}
                  </div>
                  <div className="truncate type-helper-01 text-import-sample">
                    {shown.length > 0 ? shown.join(" · ") : words.emptyColumn}
                  </div>
                </div>
              </div>
              <Icon
                icon={ArrowRight}
                size="sm"
                className="text-import-arrow @max-xl:hidden rtl:rotate-180"
              />
              <Select
                aria-label={words.fieldFor(name)}
                items={[
                  { value: NOTHING, label: words.leaveOut },
                  ...fields.map((each) => ({
                    value: each.id,
                    label: each.label,
                    description:
                      each.id !== id && map.includes(each.id)
                        ? words.taken(names[map.indexOf(each.id)] ?? "")
                        : undefined,
                  })),
                ]}
                value={id ?? NOTHING}
                onValueChange={(next) =>
                  onMapChange(column, next === NOTHING || next === null ? null : String(next))
                }
              />
              {unsure && id && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 @xl:col-span-3 @xl:justify-end">
                  <span className="type-helper-01 text-import-text">
                    {words.whichFirst(shown[0] ?? "")}
                  </span>
                  <SegmentedControl
                    size="sm"
                    aria-label={words.dateOrder(name)}
                    options={[
                      { value: "day", label: words.day },
                      { value: "month", label: words.month },
                    ]}
                    value={orders[id] ?? usualOrder(locale)}
                    onValueChange={(next) => onOrderChange(id, next as DateOrder)}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <Switch
        size="sm"
        label={words.firstRowNames}
        checked={named}
        onCheckedChange={onNamedChange}
      />
    </div>
  );
}
