import { Copy, Plus, Trash } from "@phosphor-icons/react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Field } from "../field/field";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { useFlip } from "../lib/flip";
import { MoveHandle } from "../lib/move-handle";
import { useReorder } from "../lib/reorder";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { repeatingRowsWords } from "./words";

export interface RepeatingCell<Row> {
  row: Row;
  index: number;
  /** Changes some values of this row. */
  set: (changes: Partial<Row>) => void;
}

export interface RepeatingColumn<Row> {
  id: string;
  /** In Title Case: "Quantity". The label of the field in every row. */
  header: string;
  /** Any grid track: "7rem", "2fr". @default "minmax(0,1fr)" */
  width?: string;
  align?: "start" | "end";
  required?: boolean;
  /** The control, for example a Text Input or a Select. Use `set` when it changes. */
  control: (cell: RepeatingCell<Row>) => ReactNode;
  /** It only shows something worked out from the row, such as an amount. */
  output?: boolean;
}

export interface RepeatingTotal {
  /** In Title Case: "Subtotal". */
  label: string;
  /** Use a Live Value, so it rolls while people type. */
  value: ReactNode;
  /** The one that counts, in bold. */
  strong?: boolean;
}

export interface RepeatingRowsProps<Row> {
  /** What the lines are, in Title Case: "Invoice Lines". */
  label: string;
  /** The lines, in their order. */
  rows: readonly Row[];
  /** Called with all lines after any change. */
  onRowsChange: (rows: Row[]) => void;
  /** What tells one line from another. */
  rowId: (row: Row) => string;
  /** The fields of every line. */
  columns: readonly RepeatingColumn<Row>[];
  /** Makes an empty line, with an id of its own. */
  createRow: () => Row;
  /** Makes a copy with another id. Leave it out when a copy makes no sense, as for people. */
  copyRow?: (row: Row) => Row;
  /** One line in Title Case, for its buttons and messages. @default "Line" */
  itemName?: string;
  /** @default "Add Line", with your `itemName` */
  addLabel?: string;
  /** The fewest lines. The last ones can't be taken out. @default 1 */
  min?: number;
  /** The most lines. The button to add goes away. */
  max?: number;
  /** Lets people drag lines into another order. Turn off when the order means nothing. @default true */
  reorder?: boolean;
  /** What is wrong, by row id and then by column id. */
  errors?: Record<string, Record<string, string> | undefined>;
  /** Totals under the lines, in line with the last column that is worked out. */
  totals?: readonly RepeatingTotal[];
  /** Anything else under the lines, at the end. */
  summary?: ReactNode;
  className?: string;
}

const isField = (el: EventTarget | null): el is HTMLInputElement =>
  el instanceof HTMLInputElement && !["checkbox", "radio", "hidden", "button"].includes(el.type);

/**
 * Lines inside a form that people add, copy, take out and put in order: what is on an invoice,
 * the containers of a booking, who to call in an emergency. Enter goes down to the next line and
 * starts a new one after the last, so a long list goes in without the mouse. Without room for
 * columns, every line becomes a small form with its own labels.
 */
export function RepeatingRows<Row>({
  label,
  rows,
  onRowsChange,
  rowId,
  columns,
  createRow,
  copyRow,
  itemName: given,
  addLabel,
  min = 1,
  max = Number.POSITIVE_INFINITY,
  reorder = true,
  errors,
  totals,
  summary,
  className,
}: RepeatingRowsProps<Row>): ReactElement {
  const words = useWords("repeatingRows", repeatingRowsWords);
  const itemName = given ?? words.item;
  const list = useRef<HTMLOListElement>(null);
  const [removed, setRemoved] = useState<{ row: Row; at: number } | null>(null);
  /** Where the keyboard goes once the rows have changed. */
  const goTo = useRef<{ row: string; column: string | null } | null>(null);
  const flip = useFlip(list);
  const ids = rows.map(rowId);
  const name = (index: number) => words.name(itemName, index + 1);
  const full = rows.length >= max;

  const focusCell = (id: string, column: string | null): boolean => {
    const row = list.current?.querySelector(`[data-reorder="${CSS.escape(id)}"]`);
    const cell = column ? row?.querySelector(`[data-cell="${CSS.escape(column)}"]`) : row;
    const control = cell?.querySelector<HTMLElement>(
      column === null
        ? "[data-cell] :is(input:not([type=hidden]), textarea, button, [tabindex='0'])"
        : "input:not([type=hidden]), textarea, button, [tabindex='0']",
    );
    if (!control) return false;
    control.focus();
    if (isField(control)) control.select();
    return true;
  };
  useLayoutEffect(() => {
    const to = goTo.current;
    goTo.current = null;
    if (to) focusCell(to.row, to.column);
  });

  const change = (next: Row[]) => {
    setRemoved(null);
    onRowsChange(next);
  };
  const add = (column: string | null = null) => {
    if (full) return;
    const row = createRow();
    goTo.current = { row: rowId(row), column };
    change([...rows, row]);
    announce(words.wasAdded(name(rows.length)));
  };
  const copy = (index: number) => {
    const from = rows[index];
    if (!copyRow || full || from === undefined) return;
    const row = copyRow(from);
    goTo.current = { row: rowId(row), column: null };
    change([...rows.slice(0, index + 1), row, ...rows.slice(index + 1)]);
    announce(words.wasCopied(name(index)));
  };
  const remove = (index: number) => {
    const row = rows[index];
    if (row === undefined || rows.length <= min) return;
    const next = rows.filter((_, i) => i !== index);
    // The keyboard stays near where it was.
    const near = next[Math.min(index, next.length - 1)];
    if (near !== undefined) goTo.current = { row: rowId(near), column: null };
    onRowsChange(next);
    setRemoved({ row, at: index });
    announce(words.wasRemoved(name(index)));
  };
  const undo = () => {
    if (!removed) return;
    const next = [...rows];
    next.splice(removed.at, 0, removed.row);
    goTo.current = { row: rowId(removed.row), column: null };
    change(next);
    announce(words.isBack(name(removed.at)));
  };
  const move = (id: string, to: number, dragged = false) => {
    const from = ids.indexOf(id);
    if (from < 0 || to < 0 || to >= rows.length || to === from) return;
    const next = [...rows];
    const [row] = next.splice(from, 1);
    if (row === undefined) return;
    next.splice(to, 0, row);
    // The rows already stepped aside while people dragged.
    if (dragged) flip();
    change(next);
    announce(words.wasMoved(name(from), to + 1, rows.length));
  };
  const { dragging, start, justDragged } = useReorder({
    axis: "y",
    container: list,
    ids: () => ids,
    onMove: (id, to) => move(id, to, true),
  });

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const target = event.target as HTMLElement;
    const column = target.closest<HTMLElement>("[data-cell]")?.dataset.cell ?? null;
    const id = ids[index];
    if (id === undefined) return;
    if (event.altKey && reorder && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      goTo.current = column ? { row: id, column } : null;
      move(id, index + (event.key === "ArrowUp" ? -1 : 1));
      return;
    }
    // A list that is open takes Enter for itself.
    const listOpen = target.getAttribute("aria-expanded") === "true";
    if (event.key === "Enter" && isField(target) && !listOpen && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      const next = ids[index + (event.shiftKey ? -1 : 1)];
      if (next !== undefined) focusCell(next, column);
      else if (!event.shiftKey) add(columns.find((each) => !each.output)?.id ?? null);
    }
  };

  /** While one line is dragged, the others step aside by its height. */
  const shift = (id: string, index: number): CSSProperties | undefined => {
    if (!dragging) return undefined;
    if (dragging.id === id) return { translate: `0 ${dragging.by}px` };
    const { from, to } = dragging;
    const moved = list.current?.querySelector<HTMLElement>(
      `[data-reorder="${CSS.escape(dragging.id)}"]`,
    );
    const height = moved?.offsetHeight ?? 40;
    if (index > from && index <= to) return { translate: `0 ${-height}px` };
    if (index < from && index >= to) return { translate: `0 ${height}px` };
    return undefined;
  };

  const tools = copyRow ? "4rem" : "2rem";
  const tracks = ["2rem", ...columns.map((column) => column.width ?? "minmax(0,1fr)"), tools].join(
    " ",
  );
  const grid = "@2xl:grid @2xl:grid-cols-(--line-tracks) @2xl:gap-x-2";

  const lastOutput = columns.findLastIndex((column) => column.output);
  const totalAt = (lastOutput < 0 ? columns.length - 1 : lastOutput) + 2;
  const firstField = columns.find((column) => !column.output);

  return (
    <section
      aria-label={label}
      style={{ "--line-tracks": tracks } as CSSProperties}
      className={cn("@container min-w-0", className)}
    >
      <div className="rounded-line-item border border-line-item-border bg-line-item-background">
        <div
          aria-hidden="true"
          className={cn(
            grid,
            "hidden items-center border-b border-line-item-border px-2 py-1.5 type-label-01 text-line-item-header",
          )}
        >
          <span />
          {columns.map((column) => (
            <span key={column.id} className={cn(column.align === "end" && "text-end")}>
              {column.header}
              {column.required && <span className="ms-0.5 text-field-required">*</span>}
            </span>
          ))}
        </div>
        <ol ref={list} aria-label={label} className="relative m-0 list-none p-0">
          {rows.map((row, index) => {
            const id = ids[index] ?? String(index);
            const mine = dragging?.id === id;
            const wrong = errors?.[id];
            const cell = {
              row,
              index,
              set: (changes: Partial<Row>) =>
                change(rows.map((each, i) => (i === index ? { ...each, ...changes } : each))),
            };
            return (
              <li
                key={id}
                data-reorder={id}
                data-flip={id}
                style={shift(id, index)}
                className={cn(
                  "border-b border-line-item-border bg-line-item-background last:border-b-0 first:rounded-t-line-item @2xl:first:rounded-t-none",
                  mine && "relative z-1 bg-line-item-background-dragged shadow-dragged",
                  dragging &&
                    !mine &&
                    "transition-[translate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
                )}
              >
                {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be a grid in every browser */}
                <div
                  role="group"
                  aria-label={name(index)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  className={cn(
                    grid,
                    "group/move relative items-start px-2 py-2 @max-2xl:flex @max-2xl:flex-wrap @max-2xl:items-center @max-2xl:gap-3 @max-2xl:p-3",
                  )}
                >
                  <div className="flex min-h-control-md items-center justify-center text-line-item-number @max-2xl:order-first @max-2xl:min-h-0">
                    {reorder ? (
                      <MoveHandle
                        name={name(index)}
                        at={index}
                        last={rows.length - 1}
                        onMove={(to) => move(id, to)}
                        onDragStart={(event) => start(event, id)}
                        justDragged={justDragged}
                        className="text-line-item-handle"
                      >
                        {index + 1}
                      </MoveHandle>
                    ) : (
                      <span className="type-body-compact-01 tabular-nums">{index + 1}</span>
                    )}
                  </div>
                  <span
                    aria-hidden="true"
                    className="flex-1 self-center type-heading-compact-01 text-text-primary @2xl:hidden"
                  >
                    {name(index)}
                  </span>
                  {columns.map((column) =>
                    column.output ? (
                      <div
                        key={column.id}
                        data-cell={column.id}
                        className={cn(
                          "flex min-h-control-md min-w-0 items-center type-body-compact-01 tabular-nums @max-2xl:order-last @max-2xl:min-h-0 @max-2xl:w-full @max-2xl:justify-between",
                          column.align === "end" && "justify-end",
                        )}
                      >
                        <span className="type-label-01 font-medium text-field-label @2xl:sr-only">
                          {column.header}
                        </span>
                        {column.control(cell)}
                      </div>
                    ) : (
                      <div
                        key={column.id}
                        data-cell={column.id}
                        className={cn(
                          "min-w-0 @max-2xl:order-last @max-2xl:flex-1",
                          // The first field says what the row is, so it gets a line of its own
                          column === firstField
                            ? "@max-2xl:min-w-full"
                            : "@max-2xl:min-w-[calc(50%-0.375rem)]",
                        )}
                      >
                        <Field
                          label={column.header}
                          required={column.required}
                          error={wrong?.[column.id]}
                          className="@2xl:[&>[data-vera-field-label]]:sr-only"
                        >
                          {column.control(cell)}
                        </Field>
                      </div>
                    ),
                  )}
                  <div className="flex min-h-control-md items-center justify-end @max-2xl:min-h-0">
                    {copyRow && (
                      <IconButton
                        icon={Copy}
                        size="sm"
                        label={words.copyLine(name(index))}
                        tooltip={words.copy}
                        disabled={full}
                        onClick={() => copy(index)}
                      />
                    )}
                    <IconButton
                      icon={Trash}
                      size="sm"
                      variant="danger-quiet"
                      label={words.removeLine(name(index))}
                      tooltip={words.remove}
                      disabled={rows.length <= min}
                      onClick={() => remove(index)}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="mt-2 flex flex-wrap items-start gap-x-4 gap-y-3 @2xl:relative">
        {totals && totals.length > 0 && (
          <dl
            aria-label={words.totals}
            className="order-last m-0 flex w-full flex-col gap-1 border-x border-transparent px-2 pt-1.5 type-body-compact-01 @max-2xl:px-3"
          >
            {totals.map((total) => (
              <div
                key={total.label}
                className={cn(
                  grid,
                  "@max-2xl:flex @max-2xl:justify-between",
                  total.strong ? "font-semibold text-text-primary" : "text-line-item-note",
                )}
              >
                <dt style={{ gridColumn: `1 / ${totalAt}` }} className="pe-4 text-end">
                  {total.label}
                </dt>
                <dd
                  style={{ gridColumn: totalAt }}
                  className="m-0 text-end whitespace-nowrap text-text-primary tabular-nums"
                >
                  {total.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <div
          className={cn(
            "flex min-h-control-md flex-wrap items-center gap-x-3 gap-y-1",
            totals && "@2xl:absolute @2xl:start-0 @2xl:top-0 @2xl:z-(--vera-z-raised)",
          )}
        >
          <Button
            variant="ghost"
            onClick={() => add()}
            disabled={full}
            startIcon={<Icon icon={Plus} />}
          >
            {addLabel ?? words.add(itemName)}
          </Button>
          {full && (
            <span className="type-body-compact-01 text-line-item-note">{words.full(max)}</span>
          )}
          {removed && (
            <span className="flex animate-enter items-center gap-1 type-body-compact-01 text-line-item-note reduced-motion:animate-none">
              {words.removed(name(removed.at))}
              <Button variant="ghost" size="sm" onClick={undo}>
                {words.undo}
              </Button>
            </span>
          )}
        </div>
        {summary && <div className="ms-auto min-w-0">{summary}</div>}
      </div>
    </section>
  );
}
