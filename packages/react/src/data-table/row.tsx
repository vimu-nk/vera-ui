import { CaretRight, DotsSixVertical } from "@phosphor-icons/react";
import {
  type ComponentType,
  type MouseEvent,
  memo,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { caretMotion } from "../lib/panel";
import { useWords } from "../lib/use-words";
import type { CellEdit, RowDrafts } from "./cell-editing";
import type { AfterEdit } from "./cell-editor";
import { DataCell } from "./cells";
import type { EditCellProps } from "./edit-cell";
import { canEdit, editorOf } from "./edit-values";
import { pinClass } from "./header-cell";
import { type RowHighlights, ruleVars } from "./highlights";
import { alignOf, INDENT, type Pin, rowHeight } from "./layout";
import { type ActionsShown, RowActions } from "./row-actions";
import { SelectMark } from "./select-mark";
import { TitleCell } from "./title";
import { MarkedValue, paintOf, ToneMark } from "./tone-mark";
import type { DataTableColumn, RowAction, TableDensity } from "./types";
import { dataTableWords } from "./words";

/** What a row can ask the table to do. It never changes, so rows only redraw when they must. */
export interface RowApi<Row> {
  select: (id: string, on: boolean, range: boolean) => void;
  expand: (id: string) => void;
  open: (row: Row) => void;
  /** Shows or hides the rows inside a row. */
  unfold: (id: string) => void;
  /** Only while cells can be edited. */
  edit?: (id: string, column: string) => void;
  change?: (cells: readonly CellEdit[]) => void;
  closeEditor?: (then: AfterEdit) => void;
  /** Only while rows can be moved. */
  drag?: (event: PointerEvent, id: string) => void;
  moveMenu?: (handle: HTMLElement, id: string) => void;
}

/** What a row needs to know while cells can be edited. */
export interface RowEditing {
  Cell: ComponentType<EditCellProps>;
  grid: boolean;
}

export interface RowProps<Row> {
  /** With the changes people have made to it. */
  row: Row;
  /** As the app gave it, for its actions. */
  base: Row;
  id: string;
  name: string;
  index: number;
  /** Its place among all rows, for screen readers when only some are drawn. */
  position: number | undefined;
  columns: readonly DataTableColumn<Row>[];
  titleId: string | undefined;
  pins: readonly (Pin | undefined)[];
  controls: { move?: Pin; select?: Pin; expand?: Pin; actions?: Pin };
  /** Whether there is empty room after the last column. */
  rest: boolean;
  density: TableDensity;
  wrap: boolean;
  query: string;
  selected: boolean;
  /** Whether only some of the rows inside it are chosen. */
  some: boolean;
  selectable: boolean;
  /** The name that ties radio buttons together, when only one row can be chosen. */
  one: string | undefined;
  /** How deep it sits inside other rows. Undefined when rows cannot hold rows. */
  depth: number | undefined;
  branch: boolean;
  open: boolean;
  highlight: ((row: Row) => RowHighlights | undefined) | null;
  editing: RowEditing | undefined;
  drafts: RowDrafts | undefined;
  /** The column being edited in this row, and what people typed to start. */
  editColumn: string | undefined;
  typed: string | undefined;
  /** Why rows cannot be moved right now. Null when they can. */
  stuck: string | null;
  /** While rows are dragged: how far this one steps aside, in pixels. */
  shift: number;
  lifted: boolean;
  dragging: boolean;
  expanded: boolean;
  current: boolean;
  fresh: boolean;
  opens: boolean;
  href: string | undefined;
  actions: ((row: Row) => readonly RowAction<Row>[]) | undefined;
  showActions: ActionsShown;
  api: RowApi<Row>;
  ref?: Ref<HTMLTableRowElement>;
}

/**
 * In a Data Grid the chosen cells are marked straight on the page, so choosing a thousand cells
 * draws no row again. The four edges of a range are four shadows, each on or off.
 */
const gridCell = [
  "cursor-cell select-none outline-none",
  "[--rt:0px] [--rb:0px] [--rs:0px] [--re:0px]",
  "data-[range]:bg-cell-range-background data-[range-top]:[--rt:1px] data-[range-bottom]:[--rb:-1px] data-[range-start]:[--rs:1px] data-[range-end]:[--re:-1px]",
  "data-[range]:shadow-[inset_0_var(--rt)_0_var(--color-cell-range-border),inset_0_var(--rb)_0_var(--color-cell-range-border),inset_var(--rs)_0_0_var(--color-cell-range-border),inset_var(--re)_0_0_var(--color-cell-range-border)]",
  "data-[handle]:after:absolute data-[handle]:after:end-0 data-[handle]:after:bottom-0 data-[handle]:after:size-2 data-[handle]:after:cursor-crosshair data-[handle]:after:border-s data-[handle]:after:border-t data-[handle]:after:border-table-row-background data-[handle]:after:bg-cell-range-border data-[handle]:after:content-['']",
  "data-[active]:outline-2 data-[active]:-outline-offset-2 data-[active]:outline-focus",
];

const INTERACTIVE = "a,button,input,select,textarea,label,summary,[role=checkbox],[role=switch]";

/** Whether a click on a row was meant for the row, not for a control or for selecting text. */
export function meantForRow(event: MouseEvent<HTMLElement>): boolean {
  const target = event.target as HTMLElement;
  return (
    // Menus and popovers live elsewhere in the page, but their clicks still pass through here.
    event.currentTarget.contains(target) &&
    !target.closest(INTERACTIVE) &&
    !window.getSelection()?.toString()
  );
}

/** Lines from a row to the rows inside it, as in Vera's Tree. */
function Guides({ depth }: { depth: number }): ReactNode {
  return Array.from({ length: depth }, (_, i) => (
    <span
      // biome-ignore lint/suspicious/noArrayIndexKey: one line for each level
      key={i}
      aria-hidden="true"
      style={{ insetInlineStart: 12 + 11 + i * INDENT }}
      className="absolute inset-y-0 w-px bg-tree-guide"
    />
  ));
}

function Row<T>({
  row,
  base,
  id,
  name,
  index,
  position,
  columns,
  titleId,
  pins,
  controls,
  rest,
  density,
  wrap,
  query,
  selected,
  some,
  selectable,
  one,
  depth,
  branch,
  open,
  highlight,
  editing,
  drafts,
  editColumn,
  typed,
  stuck,
  shift,
  lifted,
  dragging,
  expanded,
  current,
  fresh,
  opens,
  href,
  actions,
  showActions,
  api,
  ref,
}: RowProps<T>): ReactElement {
  const words = useWords("dataTable", dataTableWords);
  const td = "border-b border-table-divider";
  const why = highlight?.(row);
  // The colored edge goes in whichever cell is first.
  const lead = controls.move
    ? "move"
    : controls.select
      ? "select"
      : controls.expand
        ? "expand"
        : columns[0]?.id;
  const bar = why?.row && (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 start-0 w-1 bg-(--rule-mark)"
    />
  );
  return (
    <tr
      ref={ref}
      data-index={index}
      data-row={id}
      data-selected={selected || undefined}
      data-current-row={current || undefined}
      data-reorder={controls.move && !stuck ? id : undefined}
      style={{
        ...(why?.row && ruleVars(why.row.tone)),
        ...(shift ? { translate: `0 ${shift}px` } : undefined),
      }}
      aria-current={current || undefined}
      aria-rowindex={position}
      onClick={opens ? (event) => meantForRow(event) && api.open(base) : undefined}
      className={cn(
        "group/row transition-colors duration-fast-01",
        why?.row ? "bg-(--rule)" : "bg-table-row-background hover:bg-table-row-background-hover",
        "data-selected:bg-table-row-background-selected data-selected:hover:bg-table-row-background-selected-hover",
        opens && "cursor-pointer",
        fresh && "animate-flash reduced-motion:animate-none",
        lifted && "relative z-2 shadow-dragged",
        dragging &&
          !lifted &&
          "transition-[translate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
      )}
    >
      {controls.move && (
        <td
          data-control="move"
          style={controls.move.style}
          className={cn(td, "relative p-0 ps-1.5 align-middle", pinClass(controls.move))}
        >
          {lead === "move" && bar}
          <button
            type="button"
            data-move=""
            aria-label={words.moveRow(name)}
            aria-haspopup="menu"
            aria-disabled={stuck !== null || undefined}
            onPointerDown={(event) => stuck === null && api.drag?.(event, id)}
            onClick={(event) => api.moveMenu?.(event.currentTarget, id)}
            className={cn(
              "flex h-7 w-5 touch-none items-center justify-center rounded-control text-table-icon outline-none hover:bg-table-header-background-hover focus-visible:outline-2 focus-visible:outline-focus",
              stuck === null ? "cursor-grab active:cursor-grabbing" : "cursor-pointer opacity-40",
            )}
          >
            <Icon icon={DotsSixVertical} size="sm" weight="bold" />
          </button>
        </td>
      )}
      {controls.select && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: a bigger target for the checkbox inside
        <td
          data-control="select"
          style={controls.select.style}
          onMouseDown={(event) => event.shiftKey && event.preventDefault()}
          onClick={(event) => {
            if (event.target !== event.currentTarget) return;
            event.stopPropagation();
            if (selectable) api.select(id, one !== undefined || !selected, event.shiftKey);
          }}
          className={cn(
            td,
            "relative cursor-default p-0 ps-3.5 align-middle",
            pinClass(controls.select),
          )}
        >
          {lead === "select" && bar}
          <SelectMark
            one={one !== undefined}
            group={one ?? ""}
            label={words.selectRow(name)}
            checked={selected}
            some={some}
            disabled={!selectable}
            onChange={(on, range) => api.select(id, on, range)}
          />
        </td>
      )}
      {controls.expand && (
        <td
          data-control="expand"
          style={controls.expand.style}
          className={cn(td, "relative p-0 ps-2", pinClass(controls.expand))}
        >
          {lead === "expand" && bar}
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={words.detailsOf(name)}
            onClick={() => api.expand(id)}
            className="flex size-6 cursor-pointer items-center justify-center rounded-control text-table-icon outline-none hover:bg-table-header-background-hover focus-visible:outline-2 focus-visible:outline-focus"
          >
            <span className={cn(caretMotion, expanded && "rotate-90")}>
              <Icon icon={CaretRight} size={14} weight="bold" />
            </span>
          </button>
        </td>
      )}
      {columns.map((column, i) => {
        const align = alignOf(column);
        const pin = pins[i];
        const isTitle = column.id === titleId;
        const draft = drafts?.get(column.id);
        const editable = editing !== undefined && editorOf(column) !== null;
        const can = editable && canEdit(column, base);
        const mark = why?.cells?.[column.id];
        const paint = paintOf(mark);
        const grid = editing?.grid;
        const props = {
          style: mark ? { ...pin?.style, ...paint.style } : pin?.style,
          "data-column": column.id,
          "aria-readonly": grid && !can ? true : undefined,
          "aria-invalid": draft?.message ? true : undefined,
          className: cn(
            td,
            "px-3 py-1 font-normal text-table-text",
            rowHeight[density],
            align === "end" ? "text-end" : align === "center" ? "text-center" : "text-start",
            !wrap && "whitespace-nowrap",
            pinClass(pin),
            !pin &&
              (editable || depth !== undefined || lead === column.id || mark?.bar) &&
              "relative",
            paint.className,
            draft &&
              (draft.message
                ? "bg-cell-error-background"
                : draft.state === "changed" && "bg-cell-changed-background"),
            grid && gridCell,
            grid && editable && !can && "text-table-text-muted",
          ),
        };
        const value = editable ? (
          <editing.Cell
            key={column.id}
            column={column}
            row={row}
            id={id}
            name={name}
            draft={draft}
            editing={editColumn === column.id}
            typed={editColumn === column.id ? typed : undefined}
            can={can}
            grid={editing.grid}
            query={query}
            wrap={wrap}
            api={api}
          />
        ) : null;
        const shown = isTitle
          ? (value ?? (
              <TitleCell
                column={column}
                row={row}
                query={query}
                wrap={wrap}
                href={href}
                onOpen={opens ? () => api.open(base) : undefined}
              />
            ))
          : null;
        // The cell that names the row is a header, so screen readers say it with every value.
        return isTitle ? (
          <th key={column.id} scope="row" {...props}>
            {lead === column.id && bar}
            {depth !== undefined && <Guides depth={depth} />}
            <span
              className={cn((depth !== undefined || why?.row) && "flex min-w-0 items-center")}
              style={depth ? { paddingInlineStart: depth * INDENT } : undefined}
            >
              {depth !== undefined &&
                (branch ? (
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-label={words.rowsInside(name)}
                    onClick={() => api.unfold(id)}
                    className="me-1 flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-control text-table-icon outline-none hover:bg-table-header-background-hover focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    <span className={cn(caretMotion, open && "rotate-90")}>
                      <Icon icon={CaretRight} size={12} weight="bold" />
                    </span>
                  </button>
                ) : (
                  <span aria-hidden="true" className="w-7 shrink-0" />
                ))}
              {depth ? <span className="sr-only">{words.level(depth + 1)}</span> : null}
              {mark ? (
                <MarkedValue cell={mark} align={align}>
                  {shown}
                </MarkedValue>
              ) : (
                shown
              )}
              {why?.row && <ToneMark highlight={why.row} className="ms-1.5" />}
            </span>
          </th>
        ) : (
          <td key={column.id} {...props}>
            {lead === column.id && bar}
            {mark ? (
              <MarkedValue cell={mark} align={align}>
                {value ?? <DataCell column={column} row={row} query={query} wrap={wrap} />}
              </MarkedValue>
            ) : (
              (value ?? <DataCell column={column} row={row} query={query} wrap={wrap} />)
            )}
          </td>
        );
      })}
      {rest && <td aria-hidden="true" className={td} />}
      {controls.actions && (
        <td
          data-control="actions"
          style={controls.actions.style}
          className={cn(td, "p-0 px-2", pinClass(controls.actions))}
        >
          {actions && (
            <RowActions row={base} name={name} actions={actions(base)} show={showActions} />
          )}
        </td>
      )}
    </tr>
  );
}

export const TableRow = memo(Row) as typeof Row;
