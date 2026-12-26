import { useCallback, useMemo, useState } from "react";
import { useWords } from "../lib/use-words";
import type { Saving } from "../schedule/items";
import { draftPlanWords } from "./words";

export interface DraftStep<Item extends { id: string }> {
  id: string;
  /** Only what changes, or the whole thing when it is new. */
  to: Partial<Item>;
}

export interface DraftDifference<Item> {
  id: string;
  /** Nothing when it is new in this draft. */
  before: Item | undefined;
  after: Item;
}

export interface DraftPlanState<Item extends { id: string }> {
  /** The live plan with the changes of the draft on top. Give these to the schedule. */
  items: readonly Item[];
  /** Everything that is not as in the live plan. */
  changes: readonly DraftDifference<Item>[];
  /** Tries something, as one step that Undo takes back. */
  change: (steps: readonly DraftStep<Item>[]) => void;
  /** Puts one thing back to the live plan. */
  revert: (id: string) => void;
  /** Takes the last step back. */
  undo: () => void;
  /** Does it again. */
  redo: () => void;
  /** Whether there is a step to take back. */
  canUndo: boolean;
  /** Whether there is a step to do again. */
  canRedo: boolean;
  /** Back to the live plan. */
  discard: () => void;
  /** Makes the draft the live plan, through your `onPublish`. */
  publish: () => void;
  /** True while it is being published. */
  publishing: boolean;
  /** Why publishing failed. The draft stays as it was. */
  error: string | null;
}

type Layer<Item> = ReadonlyMap<string, Partial<Item>>;

const same = (a: unknown, b: unknown): boolean => {
  const read = (value: unknown) =>
    value instanceof Date
      ? value.getTime()
      : typeof value === "string" && /^\d{4}-\d\d-\d\dT/.test(value)
        ? Date.parse(value)
        : value;
  return Object.is(read(a), read(b));
};

/**
 * A copy of the plan to try things in. Nothing reaches the live plan until it is published, and
 * every step can be undone. When the live plan changes meanwhile, the draft keeps its own changes
 * and takes in the rest.
 */
export function useDraftPlan<Item extends { id: string }>({
  items: live,
  onPublish,
}: {
  items: readonly Item[];
  onPublish: (changes: readonly DraftDifference<Item>[]) => Saving;
}): DraftPlanState<Item> {
  const words = useWords("draftPlan", draftPlanWords);
  const [history, setHistory] = useState<readonly Layer<Item>[]>([new Map()]);
  const [at, setAt] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const layer = history[at] as Layer<Item>;

  const items = useMemo(() => {
    if (layer.size === 0) return live;
    const known = new Set(live.map((item) => item.id));
    return [
      ...live.map((item) => {
        const to = layer.get(item.id);
        return to ? { ...item, ...to } : item;
      }),
      ...[...layer].flatMap(([id, to]) => (known.has(id) ? [] : [{ ...to, id } as Item])),
    ];
  }, [live, layer]);
  const changes = useMemo(() => {
    const before = new Map(live.map((item) => [item.id, item]));
    return items.flatMap((after): DraftDifference<Item>[] => {
      const to = layer.get(after.id);
      if (!to) return [];
      const was = before.get(after.id);
      const moved =
        !was || Object.keys(to).some((key) => !same(was[key as keyof Item], to[key as keyof Item]));
      return moved ? [{ id: after.id, before: was, after }] : [];
    });
  }, [items, layer, live]);

  const put = useCallback(
    (next: Layer<Item>) => {
      setError(null);
      setHistory((all) => [...all.slice(0, at + 1), next]);
      setAt(at + 1);
    },
    [at],
  );
  const clear = () => {
    setHistory([new Map()]);
    setAt(0);
    setError(null);
  };

  return {
    items,
    changes,
    change: (steps) => {
      const next = new Map(layer);
      for (const { id, to } of steps) next.set(id, { ...next.get(id), ...to });
      put(next);
    },
    revert: (id) => {
      const next = new Map(layer);
      next.delete(id);
      put(next);
    },
    undo: () => setAt(Math.max(0, at - 1)),
    redo: () => setAt(Math.min(history.length - 1, at + 1)),
    canUndo: at > 0 && !publishing,
    canRedo: at < history.length - 1 && !publishing,
    discard: clear,
    publish: () => {
      const saving = onPublish(changes);
      if (!saving) {
        clear();
        return;
      }
      setPublishing(true);
      setError(null);
      saving.then(
        () => {
          setPublishing(false);
          clear();
        },
        (reason) => {
          setPublishing(false);
          setError(
            reason instanceof Error && reason.message ? reason.message : words.publishFailed,
          );
        },
      );
    },
    publishing,
    error,
  };
}
