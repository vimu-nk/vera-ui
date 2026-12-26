import type { FormatSettings } from "../formatted-value/format-provider";
import type { PanelOption } from "../select-panel/select-list";
import { tagColorFor } from "../tag/tag";
import type { DataTableColumn } from "./types";
import { labelFor, typeOf } from "./values";

/** One of a column's values as a list shows it, in the same color as in the table. */
export function listOption<Row>(
  column: DataTableColumn<Row>,
  value: string,
  settings?: FormatSettings,
): PanelOption {
  const option = column.options?.find((each) => each.value === value);
  const label = option?.label ?? labelFor(column, value, settings);
  const type = typeOf(column);
  return {
    value,
    label,
    icon: option?.icon,
    tone: option?.tone ?? (type === "status" ? "neutral" : undefined),
    color: type === "tags" ? tagColorFor(label) : undefined,
  };
}
