import { Popover as BasePopover } from "@base-ui/react/popover";
import { WarningCircle } from "@phosphor-icons/react";
import { format as formatDate } from "date-fns";
import {
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Calendar } from "../calendar/calendar";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { layer } from "../lib/overlay";
import { useWords } from "../lib/use-words";
import { popoverSurface } from "../popover/popover";
import { SelectList } from "../select-panel/select-list";
import { popupMotion } from "../tooltip/tooltip";
import type { CellInput } from "./cell-editing";
import { dayDate, dayText, editOf, editorOf, editText, problemWith, readText } from "./edit-values";
import { listOption } from "./options";
import type { DataTableColumn } from "./types";
import { isEmpty, isNumeric } from "./values";
import { cellEditingWords, cellWords } from "./words";

/** Where people go after an edit: the next row, the next column, or nowhere. */
export type AfterEdit = "down" | "up" | "next" | "previous" | "stay";

export interface CellEditorProps {
  // biome-ignore lint/suspicious/noExplicitAny: rows of any app pass through here
  column: DataTableColumn<any>;
  // biome-ignore lint/suspicious/noExplicitAny: rows of any app pass through here
  row: any;
  name: string;
  value: unknown;
  /** What people typed before, when it could not be read or saved. */
  typed?: string;
  /** Began by typing on the cell, so the old value is replaced and not selected. */
  fresh: boolean;
  message?: string;
  /** In a Data Grid, Tab and Enter move on to other cells. */
  grid: boolean;
  onSave: (input: CellInput, then: AfterEdit) => void;
  onCancel: () => void;
}

/** A panel under the cell that lets the table be. It never takes focus by itself. */
function Panel({
  anchor,
  label,
  onClose,
  focus,
  padded = false,
  children,
}: {
  anchor: RefObject<HTMLElement | null>;
  label: string;
  /** Told how it closed: Escape cancels, anything else keeps. */
  onClose: (escaped: boolean) => void;
  focus: boolean;
  padded?: boolean;
  children: ReactNode;
}): ReactElement {
  return (
    <BasePopover.Root
      open
      onOpenChange={(open, details) => !open && onClose(details.reason === "escape-key")}
    >
      <BasePopover.Portal>
        <BasePopover.Positioner
          anchor={anchor}
          side="bottom"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className={cn(layer.popover, "outline-none")}
        >
          <BasePopover.Popup
            data-cell-panel=""
            aria-label={label}
            initialFocus={focus ? undefined : false}
            finalFocus={false}
            className={cn(
              popoverSurface,
              "max-w-[calc(100vw-1rem)] type-body-compact-01",
              padded && "p-3",
              popupMotion,
            )}
          >
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

function Problem({ id, children }: { id?: string; children: ReactNode }): ReactElement {
  return (
    <p id={id} role="alert" className="flex max-w-72 items-start gap-1.5 text-cell-error-text">
      <Icon icon={WarningCircle} size="sm" weight="fill" className="mt-0.5 shrink-0" />
      {children}
    </p>
  );
}

/** The editor for one cell, by the kind of value its column holds. */
export function CellEditor(props: CellEditorProps): ReactElement {
  const kind = editorOf(props.column);
  if (kind === "choice" || kind === "tags") return <ListEditor {...props} />;
  if (kind === "custom") return <OwnEditor {...props} />;
  return <TypedEditor {...props} dates={kind === "date"} />;
}

/** Text, numbers and dates are typed straight into the cell. Dates get a calendar underneath. */
function TypedEditor({
  column,
  row,
  name,
  value,
  typed,
  fresh,
  message: given,
  grid,
  onSave,
  onCancel,
  dates,
}: CellEditorProps & { dates: boolean }): ReactElement {
  const settings = useFormat();
  const [start] = useState(() => {
    if (typed !== undefined) return typed;
    const day = dates ? dayDate(value) : undefined;
    // The month in letters, so nobody mixes up 03/04 and 04/03.
    return day ? formatDate(day, "dd MMM yyyy") : editText(column, value, settings);
  });
  const words = useWords("cellEditing", cellEditingWords);
  const [text, setText] = useState(start);
  const [message, setMessage] = useState(given);
  const input = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  const messageId = useId();
  useLayoutEffect(() => {
    input.current?.focus({ preventScroll: true });
    if (!fresh) input.current?.select();
  }, [fresh]);

  const finish = (then: AfterEdit, strict: boolean, next = text) => {
    if (done.current) return;
    // Enter waits for a value that makes sense. Leaving the cell keeps what was typed, marked.
    if (strict && (next !== start || given)) {
      const read = readText(column, next, settings);
      const wrong =
        "problem" in read ? read.problem : problemWith(column, row, read.value, settings);
      if (wrong) {
        setMessage(wrong);
        return;
      }
    }
    done.current = true;
    onSave({ text: next }, then);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    // The table around it must not move while people edit.
    event.stopPropagation();
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      finish(event.shiftKey ? "up" : "down", true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      done.current = true;
      onCancel();
    } else if (event.key === "Tab") {
      if (grid) event.preventDefault();
      finish(event.shiftKey ? "previous" : "next", false);
    } else if (event.key === "ArrowDown" && dates) {
      event.preventDefault();
      document.querySelector<HTMLElement>("[data-cell-panel] [tabindex='0']")?.focus();
    }
  };
  const day = dates ? readText(column, text, settings) : null;
  const chosen = day && "value" in day ? dayDate(day.value) : undefined;
  return (
    <>
      <input
        ref={input}
        value={text}
        aria-label={`${column.header}, ${name}`}
        aria-invalid={message ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        inputMode={isNumeric(column) ? "decimal" : undefined}
        autoComplete="off"
        onChange={(event) => {
          setText(event.currentTarget.value);
          setMessage(undefined);
        }}
        onKeyDown={onKeyDown}
        onBlur={(event) => {
          const to = event.relatedTarget as HTMLElement | null;
          if (!to?.closest("[data-cell-panel]")) finish("stay", false);
        }}
        className={cn(
          "absolute inset-0 z-1 size-full min-w-0 bg-cell-editor-background px-3 text-table-text outline-2 -outline-offset-2 outline-focus pointer-coarse:text-[1rem]",
          message && "outline-cell-error-marker",
          isNumeric(column) && "text-end tabular-nums",
        )}
      />
      {(dates || message) && (
        <Panel
          anchor={input}
          label={message && !dates ? words.problem : words.choose(column.header)}
          focus={false}
          padded
          onClose={(escaped) => {
            if (!escaped) return finish("stay", false);
            done.current = true;
            onCancel();
          }}
        >
          {message && <Problem id={messageId}>{message}</Problem>}
          {dates && (
            <Calendar
              mode="single"
              captionLayout="dropdown"
              defaultMonth={chosen}
              selected={chosen}
              onSelect={(date) => finish("stay", false, date ? dayText(date) : "")}
              className={cn(message && "mt-2")}
            />
          )}
        </Panel>
      )}
    </>
  );
}

const NOTHING = "";

/** One choice, or several tags, from the column's options. */
function ListEditor({ column, value, message, onSave, onCancel }: CellEditorProps): ReactElement {
  const { notSet } = useWords("cells", cellWords);
  const many = editorOf(column) === "tags";
  const anchor = useRef<HTMLSpanElement>(null);
  const [picked, setPicked] = useState<readonly string[]>(() =>
    isEmpty(value) ? [] : (Array.isArray(value) ? value : [value]).map(String),
  );
  const options = (column.options ?? []).map((option) => listOption(column, option.value));
  const optional = !many && !editOf(column).required;
  return (
    <>
      <span
        ref={anchor}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-1 outline-2 -outline-offset-2 outline-focus"
      />
      <Panel
        anchor={anchor}
        label={column.header}
        focus
        onClose={(escaped) => {
          if (many && !escaped) onSave({ value: picked }, "stay");
          else onCancel();
        }}
      >
        {message && (
          <div className="px-3 pt-3">
            <Problem>{message}</Problem>
          </div>
        )}
        <SelectList
          label={column.header}
          multiple={many}
          items={optional ? [{ value: NOTHING, label: notSet }, ...options] : options}
          value={picked}
          onValueChange={(next) => {
            if (many) setPicked(next);
            else if (next[0] !== undefined)
              onSave({ value: next[0] === NOTHING ? null : next[0] }, "stay");
            // Choosing what was already chosen changes nothing.
            else onCancel();
          }}
          className="w-max min-w-(--anchor-width) max-w-72"
        />
      </Panel>
    </>
  );
}

/** The app's own editor, in a panel with Save and Cancel. */
function OwnEditor({
  column,
  row,
  value,
  message,
  onSave,
  onCancel,
}: CellEditorProps): ReactElement | null {
  const anchor = useRef<HTMLSpanElement>(null);
  const words = useWords("cellEditing", cellEditingWords);
  const [now, setNow] = useState(value);
  const Control = editOf(column).control;
  if (!Control) return null;
  return (
    <>
      <span
        ref={anchor}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-1 outline-2 -outline-offset-2 outline-focus"
      />
      <Panel
        anchor={anchor}
        label={column.header}
        focus
        padded
        onClose={(escaped) => (escaped ? onCancel() : onSave({ value: now }, "stay"))}
      >
        <div className="flex w-64 max-w-full flex-col gap-3">
          {message && <Problem>{message}</Problem>}
          <Control
            row={row}
            value={now}
            onValueChange={setNow}
            onDone={(...last) => onSave({ value: last.length > 0 ? last[0] : now }, "stay")}
            onCancel={onCancel}
            label={column.header}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={onCancel}>
              {words.cancel}
            </Button>
            <Button size="sm" onClick={() => onSave({ value: now }, "stay")}>
              {words.save}
            </Button>
          </div>
        </div>
      </Panel>
    </>
  );
}
