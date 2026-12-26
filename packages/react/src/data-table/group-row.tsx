import { CaretRight } from "@phosphor-icons/react";
import { type CSSProperties, type ReactElement, type Ref, useMemo } from "react";
import { Checkbox } from "../checkbox/checkbox";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { caretMotion } from "../lib/panel";
import { useWords } from "../lib/use-words";
import { DataCell } from "./cells";
import { type AnyTable, countOf } from "./context";
import { pinClass } from "./header-cell";
import { alignOf, INDENT, MAX_CONTENT, type Pin } from "./layout";
import type { GroupLine, TableLine } from "./lines";
import { summariesOf } from "./summary";
import { SummaryValue } from "./summary-row";
import { typeOf } from "./values";
import { dataTableWords } from "./words";

/** How many levels of headings stay in view. More would leave little room for the rows. */
export const STACK = 3;

/** The room the longest group name needs, with its arrow and its count. */
export const groupWidth = <Row,>(lines: readonly TableLine<Row>[]): number =>
  lines.reduce((most, line) => {
    if (line.kind !== "group") return most;
    const count = String(line.rows.length).length;
    const width = (line.label.length + count) * 7.5 + 72 + line.depth * INDENT;
    return Math.min(MAX_CONTENT, Math.max(most, Math.ceil(width)));
  }, 0);

/** A group's name, drawn like the values in its column. */
export function GroupName({
  line,
  table,
}: {
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  line: GroupLine<any>;
  table: AnyTable;
}): ReactElement {
  const write = useCount();
  const words = useWords("dataTable", dataTableWords);
  const { column, filled, label, sample, path, rows, continued } = line;
  const drawn =
    filled &&
    typeof column.groupable !== "function" &&
    !column.cell &&
    ["status", "person"].includes(typeOf(column));
  const count = table.options.server ? table.options.server.groups?.[path]?.count : rows.length;
  return (
    <>
      {/* "Yes" alone says little, so a yes or no keeps its column's name in sight. */}
      <span
        className={
          typeOf(column) === "boolean" || !filled ? "font-normal text-table-text-muted" : "sr-only"
        }
      >
        {column.header}:{" "}
      </span>
      {drawn ? (
        <DataCell column={{ ...column, href: undefined, description: undefined }} row={sample} />
      ) : (
        <span className={cn("truncate", !filled && "font-normal text-table-text-muted")}>
          {label}
        </span>
      )}
      {count !== undefined && (
        <span className="shrink-0 type-label-01 font-normal text-table-group-count tabular-nums">
          <span aria-hidden="true">{write(count)}</span>
          <span className="sr-only">, {countOf(count, table.noun, table.settings.locale)}</span>
        </span>
      )}
      {continued && (
        <span className="shrink-0 type-label-01 font-normal text-table-text-muted">
          {words.continued}
        </span>
      )}
    </>
  );
}

/**
 * The heading above a group of rows: its value, how many rows it holds, and their totals, each
 * under its own column. It opens and closes the group, and stays in view while its rows scroll by.
 * Groups inside groups stack under each other, so people always see the whole path to a row. The
 * line after a heading is always a heading or its own rows, so each one covers the last by itself.
 */
export function GroupRow({
  line,
  table,
  pins,
  controls,
  widths,
  rest,
  sticky,
  index,
  onToggle,
  ref,
}: {
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  line: GroupLine<any>;
  table: AnyTable;
  pins: readonly (Pin | undefined)[];
  controls: { move?: Pin; select?: Pin; expand?: Pin; actions?: Pin };
  widths: readonly number[];
  /** Whether there is empty room after the last column. */
  rest: boolean;
  sticky: boolean;
  index?: number;
  onToggle: (key: string) => void;
  ref?: Ref<HTMLTableRowElement>;
}): ReactElement {
  const words = useWords("dataTable", dataTableWords);
  const { visibleColumns, selection, options, current } = table;
  const { key, rows, depth, open, path, label } = line;
  const { server } = options;
  const summaries = useMemo(() => {
    const known = server?.groups?.[path]?.summaries;
    // The rows on this page are not the whole group, so without the server's numbers it says none.
    if (server && !known) return null;
    return summariesOf(visibleColumns, rows.map(current), known);
  }, [server, path, visibleColumns, rows, current]);

  const summed = visibleColumns.findIndex((column) => typeof column.summary === "string");
  const firstTotal = summed < 1 ? visibleColumns.length : summed;
  const pinned = visibleColumns.findIndex((_, i) => pins[i]?.side !== "start");
  const span = pinned > 0 ? Math.min(pinned, firstTotal) : firstTotal;
  const room = widths.slice(0, firstTotal).reduce((sum, width) => sum + width, 0);
  const able = rows.filter(selection.can);
  const picked = able.filter((row) => selection.has(table.rowId(row))).length;

  const cell = (pin: Pin | undefined) =>
    cn(
      "border-b border-table-divider bg-inherit h-9 compact:h-8",
      pinClass(pin),
      sticky && depth < STACK && "sticky top-(--stack-at) z-2",
    );
  const blank = (pin: Pin | undefined, name: string) =>
    pin && <td key={name} style={pin.style} className={cell(pin)} />;
  return (
    <tr
      ref={ref}
      data-index={index}
      data-group={key}
      style={
        { "--stack-at": `calc(var(--group-top) + ${depth} * var(--group-row))` } as CSSProperties
      }
      className="bg-table-group-background"
    >
      {blank(controls.move, "move")}
      {controls.select && (
        <td
          style={controls.select.style}
          className={cn(cell(controls.select), "p-0 ps-3.5 align-middle")}
        >
          {selection.mode === "many" && (
            <Checkbox
              aria-label={words.selectGroup(label)}
              checked={able.length > 0 && picked === able.length}
              indeterminate={picked > 0 && picked < able.length}
              disabled={able.length === 0}
              onCheckedChange={(on) => selection.toggleRows(rows, on)}
              className="align-middle"
            />
          )}
        </td>
      )}
      {blank(controls.expand, "expand")}
      <th
        scope="row"
        colSpan={span}
        style={pins[0]?.side === "start" ? pins[0].style : undefined}
        className={cn(
          cell(pins[0]?.side === "start" ? pins[0] : undefined),
          "overflow-visible px-1.5 text-start font-semibold text-table-text",
        )}
      >
        <button
          type="button"
          aria-expanded={open}
          onClick={() => onToggle(key)}
          style={{ marginInlineStart: depth * INDENT, maxWidth: room - 12 - depth * INDENT }}
          className="flex h-7 w-max min-w-0 in-data-measuring:hidden cursor-pointer items-center gap-2 rounded-control ps-1 pe-2 text-start [font:inherit] text-inherit outline-none hover:bg-table-group-background-hover focus-visible:outline-2 focus-visible:outline-focus"
        >
          <span className={cn("shrink-0 text-table-icon", caretMotion, open && "rotate-90")}>
            <Icon icon={CaretRight} size={12} weight="bold" />
          </span>
          <GroupName line={line} table={table} />
        </button>
      </th>
      {visibleColumns.slice(span).map((column, i) => {
        const pin = pins[span + i];
        const align = alignOf(column);
        return (
          <td
            key={column.id}
            style={pin?.style}
            className={cn(
              cell(pin),
              "px-3 font-medium text-table-text",
              align === "end" ? "text-end" : align === "center" ? "text-center" : "text-start",
            )}
          >
            <SummaryValue column={column} rows={rows} summary={summaries?.get(column.id)} />
          </td>
        );
      })}
      {rest && <td aria-hidden="true" className={cell(undefined)} />}
      {blank(controls.actions, "actions")}
    </tr>
  );
}
