import { useMemo, useRef, useState } from "react";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import type { Saving } from "./items";
import { scheduleWords } from "./words";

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
  const shared = useWords("schedule", scheduleWords);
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
        const words = error instanceof Error && error.message ? error.message : shared.notSaved;
        setFailure({ title, words });
        announce(`${shared.isBack(title)}. ${words}`, "assertive");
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
