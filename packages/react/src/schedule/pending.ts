import { useMemo, useRef, useState } from "react";
import { announce } from "../live-announcer/live-announcer";
import type { Saving } from "./items";

export interface MoveFailure {
  /** "Brake Check" */
  title: string;
  words: string;
}

/**
 * Shows a change at once and saves it behind the scenes. When saving fails, everything goes back
 * to where it was and says why.
 */
export function usePending<Item extends { id: string }>(
  items: readonly Item[],
): {
  shown: readonly Item[];
  failure: MoveFailure | null;
  forget: () => void;
  run: (
    changes: readonly { id: string; to: Partial<Item> }[],
    save: () => Saving,
    title: string,
  ) => void;
} {
  const [waiting, setWaiting] = useState<readonly { key: number; id: string; to: Partial<Item> }[]>(
    [],
  );
  const [failure, setFailure] = useState<MoveFailure | null>(null);
  const count = useRef(0);
  const shown = useMemo(
    () =>
      waiting.length === 0
        ? items
        : items.map((item) =>
            Object.assign(
              {},
              item,
              ...waiting.filter((each) => each.id === item.id).map((each) => each.to),
            ),
          ),
    [items, waiting],
  );
  return {
    shown,
    failure,
    forget: () => setFailure(null),
    run: (changes, save, title) => {
      setFailure(null);
      count.current += 1;
      const key = count.current;
      const fail = (error: unknown) => {
        const words =
          error instanceof Error && error.message
            ? error.message
            : "This couldn't be saved. Try again in a moment.";
        setFailure({ title, words });
        announce(`${title} is back where it was. ${words}`, "assertive");
      };
      let saving: Saving;
      try {
        saving = save();
      } catch (error) {
        fail(error);
        return;
      }
      if (!saving) return;
      setWaiting((all) => [...all, ...changes.map((each) => ({ ...each, key }))]);
      const done = () => setWaiting((all) => all.filter((each) => each.key !== key));
      saving.then(done, (error) => {
        done();
        fail(error);
      });
    },
  };
}
