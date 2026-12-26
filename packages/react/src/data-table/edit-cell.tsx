import { CaretDown, Check, WarningCircle } from "@phosphor-icons/react";
import { type ReactElement, useLayoutEffect, useRef } from "react";
import { Checkbox } from "../checkbox/checkbox";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { Spinner } from "../lib/spinner";
import { useWords } from "../lib/use-words";
import type { Draft } from "./cell-editing";
import { type AfterEdit, CellEditor } from "./cell-editor";
import { DataCell } from "./cells";
import { editorOf, editText } from "./edit-values";
import { alignOf } from "./layout";
import type { RowApi } from "./row";
import type { DataTableColumn } from "./types";
import { cellValue, labelFor } from "./values";
import { cellEditingWords } from "./words";

export interface EditCellProps {
  // biome-ignore lint/suspicious/noExplicitAny: rows of any app pass through here
  column: DataTableColumn<any>;
  /** The row with every change in it that makes sense. */
  // biome-ignore lint/suspicious/noExplicitAny: rows of any app pass through here
  row: any;
  id: string;
  name: string;
  draft: Draft | undefined;
  editing: boolean;
  /** What people typed on the cell to start editing. */
  typed: string | undefined;
  /** False for locked cells, which only show their value. */
  can: boolean;
  grid: boolean;
  query: string;
  wrap: boolean;
  // biome-ignore lint/suspicious/noExplicitAny: rows of any app pass through here
  api: RowApi<any>;
}

/** The corner that says a value is not saved yet. */
const corner =
  "pointer-events-none absolute end-0 top-0 size-0 border-t-8 border-s-8 border-s-transparent";

/**
 * A cell people can change. It always looks editable: a dotted line under what can be typed, a
 * small arrow beside what can be chosen.
 */
export function EditCell({
  column,
  row,
  id,
  name,
  draft,
  editing,
  typed,
  can,
  grid,
  query,
  wrap,
  api,
}: EditCellProps): ReactElement {
  const settings = useFormat();
  const words = useWords("cellEditing", cellEditingWords);
  const kind = editorOf(column);
  const button = useRef<HTMLButtonElement>(null);
  const was = useRef(false);
  useLayoutEffect(() => {
    // The editor has gone, so focus comes back to the cell it was in.
    if (was.current && !editing && !document.activeElement?.closest("input,button,a,[tabindex]"))
      button.current?.focus({ preventScroll: true });
    was.current = editing;
  }, [editing]);

  const invalid = draft?.state === "invalid";
  const value = invalid ? draft.value : cellValue(column, row);
  const wrong = draft?.message;
  const change = (next: unknown) => api.change?.([{ id, column: column.id, value: next }]);

  const marks = (
    <>
      {draft?.state === "changed" && (
        <>
          <span aria-hidden="true" className={cn(corner, "border-t-cell-changed-marker")} />
          <span className="sr-only"> ({words.notSavedYet})</span>
        </>
      )}
      {draft?.state === "saving" && (
        <>
          <Spinner className="ms-1 size-icon-xs shrink-0 text-table-icon" />
          <span className="sr-only"> ({words.saving})</span>
        </>
      )}
      {wrong && (
        <>
          <Icon
            icon={WarningCircle}
            size="sm"
            weight="fill"
            className="ms-1 shrink-0 text-cell-error-marker"
          />
          <span className="sr-only"> ({wrong})</span>
        </>
      )}
    </>
  );
  const plain = invalid ? (
    <span className="truncate">{draft.text ?? editText(column, value, settings)}</span>
  ) : (
    <DataCell column={column} row={row} query={query} wrap={wrap} />
  );
  const align = alignOf(column);
  const line = cn(
    "flex min-w-0 max-w-full items-center",
    align === "end" && "justify-end",
    align === "center" && "justify-center",
  );

  const editor = editing && (
    <CellEditor
      column={column}
      row={row}
      name={name}
      value={value}
      typed={typed ?? draft?.text}
      fresh={typed !== undefined}
      message={wrong}
      grid={grid}
      onCancel={() => api.closeEditor?.("stay")}
      onSave={(input, then: AfterEdit) => {
        api.change?.([{ id, column: column.id, ...input }]);
        api.closeEditor?.(then);
      }}
    />
  );

  if (!can)
    return (
      <span className={line}>
        {plain}
        {marks}
      </span>
    );
  if (kind === "switch")
    return (
      <span className={line}>
        {grid ? (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "flex size-4 items-center justify-center rounded-choice border border-choice-border bg-choice-background text-choice-mark",
                Boolean(value) && "border-transparent bg-choice-background-checked",
              )}
            >
              {Boolean(value) && <Icon icon={Check} size={12} weight="bold" />}
            </span>
            <span className="sr-only">{labelFor(column, String(Boolean(value)), settings)}</span>
          </>
        ) : (
          <Checkbox
            aria-label={`${column.header}, ${name}`}
            checked={Boolean(value)}
            onCheckedChange={(on) => change(on)}
          />
        )}
        {marks}
      </span>
    );
  const listed = kind === "choice" || kind === "tags" || kind === "custom";
  const face = (
    <>
      <span
        className={cn(
          "min-w-0",
          !listed && !grid && "border-b border-dotted border-cell-edit-line",
          !wrap && "truncate",
        )}
      >
        {plain}
      </span>
      {listed && (
        <Icon
          icon={CaretDown}
          size={10}
          weight="bold"
          className={cn("ms-1.5 shrink-0 text-table-icon", grid && "ms-auto ps-0")}
        />
      )}
      {marks}
    </>
  );
  if (grid)
    return (
      <>
        <span className={line}>{face}</span>
        {editor}
      </>
    );
  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => api.edit?.(id, column.id)}
        className={cn(
          line,
          "relative -mx-1.5 min-h-7 max-w-[calc(100%+0.75rem)] cursor-pointer rounded-control px-1.5 text-start [font:inherit] text-inherit",
          "transition-colors duration-fast-02 hover:bg-cell-background-hover",
          "outline-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
          align === "end" && "ms-auto text-end",
        )}
      >
        <span className="sr-only">{words.edit(column.header)}</span>
        {face}
      </button>
      {wrong && !editing && (
        <span aria-hidden="true" className="block truncate type-helper-01 text-cell-error-text">
          {wrong}
        </span>
      )}
      {editor}
    </>
  );
}
