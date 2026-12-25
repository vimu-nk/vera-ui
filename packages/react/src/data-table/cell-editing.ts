import { type ComponentType, useCallback, useMemo, useRef, useState } from "react";
import type { FormatSettings } from "../formatted-value/format-provider";
import { announce } from "../live-announcer/live-announcer";
import { EditCell, type EditCellProps } from "./edit-cell";
import { EditSaveBar, type EditSaveBarProps } from "./edit-save-bar";
import { canEdit, problemWith, readText, sameValue } from "./edit-values";
import type { DataTableColumn } from "./types";
import { cellValue } from "./values";

/** One value people changed. */
export interface CellChange<Row> {
  row: Row;
  id: string;
  column: string;
  value: unknown;
  previous: unknown;
}

/** A change your server refused, and why, in a sentence that says how to fix it. */
export interface CellProblem {
  id: string;
  column: string;
  message: string;
}

export interface UseCellEditingOptions<Row> {
  /**
   * Saves changes: one after each edit, or several after a paste or Save Changes. Update your
   * rows here. Throw an Error to refuse them all, or return the ones that were refused.
   */
  onSave: (
    changes: readonly CellChange<Row>[],
    // biome-ignore lint/suspicious/noConfusingVoidType: most apps have nothing to return
  ) => void | readonly CellProblem[] | Promise<void | readonly CellProblem[]>;
  /**
   * `each` saves every change at once. `together` collects them until people press Save Changes,
   * for heavy entry such as a payroll run. @default "each"
   */
  saving?: "each" | "together";
}

/** What people typed or chose: text still to be read, or a value. */
export type CellInput = { text: string } | { value: unknown };
export type CellEdit = { id: string; column: string } & CellInput;

/** A change that is not in the app's own rows yet. */
export interface Draft {
  /** The value, when what was typed makes sense. */
  value?: unknown;
  /** What was typed, when it does not. It is never thrown away. */
  text?: string;
  previous: unknown;
  state: "changed" | "saving" | "failed" | "invalid";
  message?: string;
}
export type RowDrafts = ReadonlyMap<string, Draft>;
type Drafts = ReadonlyMap<string, RowDrafts>;

export interface ActiveEditor {
  id: string;
  column: string;
  /** What to start with, when people began by typing on the cell. */
  text?: string;
}

/** What the table tells it: how to find rows and columns. */
interface Surroundings<Row> {
  settings: FormatSettings;
  row: (id: string) => Row | undefined;
  column: (id: string) => DataTableColumn<Row> | undefined;
}

export interface CellEditing<Row> {
  together: boolean;
  /** Changes that are not saved, by row and column. */
  drafts: Drafts;
  active: ActiveEditor | null;
  /** How many cells have a change that is not saved, and how many of those need fixing. */
  changes: number;
  problems: number;
  saving: boolean;
  canUndo: boolean;
  canRedo: boolean;
  /** Changes cells, as one step to undo. Locked cells are left alone. */
  change: (cells: readonly CellEdit[]) => void;
  undo: () => void;
  redo: () => void;
  /** Saves everything, for `saving="together"`. Does nothing while something needs fixing. */
  save: () => void;
  discard: () => void;
  open: (id: string, column: string, text?: string) => void;
  close: () => void;
  /** @internal */
  connect: (around: Surroundings<Row>) => void;
  /** @internal The parts that draw it, so tables without editing stay small. */
  parts: { Cell: ComponentType<EditCellProps>; SaveBar: ComponentType<EditSaveBarProps> };
}

interface Step {
  cells: { id: string; column: string; before: CellInput; after: CellInput }[];
}

const parts = { Cell: EditCell, SaveBar: EditSaveBar };

/**
 * Lets people change values in a Data Table or a Data Grid: checks them, keeps what was typed
 * when a save fails, and can undo. Give the result to `useDataTable` as `editing`, and mark
 * columns with `edit`.
 */
export function useCellEditing<Row extends object>({
  onSave,
  saving: when = "each",
}: UseCellEditingOptions<Row>): CellEditing<Row> {
  const together = when === "together";
  const latest = useRef({ onSave, together });
  latest.current = { onSave, together };
  const around = useRef<Surroundings<Row> | null>(null);
  const store = useRef<Drafts>(new Map());
  const [drafts, setDrafts] = useState<Drafts>(store.current);
  const [active, setActive] = useState<ActiveEditor | null>(null);
  const [saving, setSaving] = useState(false);
  const past = useRef<Step[]>([]);
  const future = useRef<Step[]>([]);
  const [, moved] = useState(0);

  /** Changes some drafts. Rows that are not touched keep the same object, so they do not redraw. */
  const put = useCallback(
    (list: readonly { id: string; column: string; draft: Draft | null }[]) => {
      if (list.length === 0) return;
      const next = new Map(store.current);
      const touched = new Map<string, Map<string, Draft>>();
      for (const { id, column, draft } of list) {
        let row = touched.get(id);
        if (!row) {
          row = new Map(next.get(id));
          touched.set(id, row);
        }
        if (draft) row.set(column, draft);
        else row.delete(column);
      }
      for (const [id, row] of touched) {
        if (row.size > 0) next.set(id, row);
        else next.delete(id);
      }
      store.current = next;
      setDrafts(next);
    },
    [],
  );

  const send = useCallback(
    async (cells: readonly { id: string; column: string }[]) => {
      const sent = cells.flatMap(({ id, column }) => {
        const draft = store.current.get(id)?.get(column);
        const row = around.current?.row(id);
        return draft && row && draft.state !== "invalid" ? [{ id, column, draft, row }] : [];
      });
      if (sent.length === 0) return true;
      const going = sent.map((each) => ({
        ...each,
        draft: { ...each.draft, state: "saving" as const, message: undefined },
      }));
      put(going);
      let refused: readonly CellProblem[] = [];
      let all: string | undefined;
      try {
        const answer = await latest.current.onSave(
          sent.map(({ id, column, draft, row }) => ({
            row,
            id,
            column,
            value: draft.value,
            previous: draft.previous,
          })),
        );
        refused = answer ?? [];
      } catch (error) {
        all = error instanceof Error && error.message ? error.message : "Couldn't save. Try again.";
      }
      const messageFor = (id: string, column: string) =>
        all ?? refused.find((each) => each.id === id && each.column === column)?.message;
      put(
        going.flatMap(({ id, column, draft }) => {
          // People may have changed it again while it was being saved.
          if (store.current.get(id)?.get(column) !== draft) return [];
          const message = messageFor(id, column);
          return [{ id, column, draft: message ? { ...draft, state: "failed", message } : null }];
        }),
      );
      const failed = all ? sent.length : refused.length;
      if (failed > 0)
        announce(
          all ??
            `${failed} ${failed === 1 ? "change was" : "changes were"} not saved. ${refused[0]?.message}`,
          "assertive",
        );
      else announce(sent.length === 1 ? "Saved." : `${sent.length} changes saved.`);
      return failed === 0;
    },
    [put],
  );

  const write = useCallback(
    (cells: readonly CellEdit[]): Step["cells"] => {
      const world = around.current;
      if (!world) return [];
      const done: Step["cells"] = [];
      const next: { id: string; column: string; draft: Draft | null }[] = [];
      const good: { id: string; column: string }[] = [];
      for (const cell of cells) {
        const row = world.row(cell.id);
        const column = world.column(cell.column);
        if (!row || !column || !canEdit(column, row)) continue;
        const saved = cellValue(column, row);
        const old = store.current.get(cell.id)?.get(cell.column);
        const read = "text" in cell ? readText(column, cell.text, world.settings) : cell;
        const value = "value" in read ? read.value : undefined;
        const message =
          "problem" in read ? read.problem : problemWith(column, row, value, world.settings);
        const before: CellInput = old
          ? old.text !== undefined
            ? { text: old.text }
            : { value: old.value }
          : { value: saved };
        // What was typed stays, even when it cannot be read as a number or a date.
        const unread = "problem" in read && "text" in cell;
        const after: CellInput = unread ? { text: cell.text } : { value };
        if (JSON.stringify(before) === JSON.stringify(after) && old?.state !== "failed") continue;
        done.push({ id: cell.id, column: cell.column, before, after });
        const at = { id: cell.id, column: cell.column };
        if (!message && sameValue(value, saved)) next.push({ ...at, draft: null });
        else {
          next.push({
            ...at,
            draft: {
              ...(unread ? { text: cell.text } : { value }),
              previous: saved,
              state: message ? "invalid" : "changed",
              message,
            },
          });
          if (!message) good.push(at);
        }
      }
      put(next);
      if (!latest.current.together) void send(good);
      const wrong = next.find((each) => each.draft?.message)?.draft?.message;
      if (wrong) announce(wrong, "assertive");
      return done;
    },
    [put, send],
  );

  const [actions] = useState(() => {
    const again = (from: typeof past, to: typeof past, side: "before" | "after", word: string) => {
      const step = from.current.pop();
      if (!step) return;
      to.current.push(step);
      write(step.cells.map((cell) => ({ id: cell.id, column: cell.column, ...cell[side] })));
      announce(
        step.cells.length === 1 ? `Change ${word}.` : `${step.cells.length} changes ${word}.`,
      );
      moved((n) => n + 1);
    };
    return {
      change: (cells: readonly CellEdit[]) => {
        const done = write(cells);
        if (done.length === 0) return;
        past.current = [...past.current.slice(-99), { cells: done }];
        future.current = [];
        moved((n) => n + 1);
      },
      undo: () => again(past, future, "before", "undone"),
      redo: () => again(future, past, "after", "made again"),
      save: async () => {
        const all = [...store.current].flatMap(([id, row]) =>
          [...row].map(([column, draft]) => ({ id, column, draft })),
        );
        const wrong = all.filter(({ draft }) => draft.state === "invalid").length;
        if (wrong > 0) {
          announce(
            `${wrong} ${wrong === 1 ? "cell needs" : "cells need"} fixing before you can save.`,
            "assertive",
          );
          return;
        }
        setSaving(true);
        const fine = await send(all);
        setSaving(false);
        if (!fine) return;
        // Saved work is no longer something Undo can quietly take back.
        past.current = [];
        future.current = [];
        moved((n) => n + 1);
      },
      discard: () => {
        store.current = new Map();
        setDrafts(store.current);
        past.current = [];
        future.current = [];
        moved((n) => n + 1);
        announce("Changes discarded.");
      },
      open: (id: string, column: string, text?: string) => setActive({ id, column, text }),
      close: () => setActive(null),
      connect: (next: Surroundings<Row>) => {
        around.current = next;
      },
    };
  });

  const [changes, problems] = useMemo(() => {
    const all = [...drafts.values()].flatMap((row) => [...row.values()]);
    return [all.length, all.filter((each) => each.message).length];
  }, [drafts]);

  return {
    ...actions,
    together,
    drafts,
    active,
    changes,
    problems,
    saving,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
    parts,
  };
}
