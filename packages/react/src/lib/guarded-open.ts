import { useCallback, useRef, useState } from "react";

export interface GuardedOpenOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** While true, closing asks first: Keep Editing or Discard Changes. */
  dirty?: boolean;
  /** While true (an action is running), the overlay cannot be closed. */
  locked?: boolean;
}

/**
 * Open state for dialogs and drawers, controlled or not, that can refuse to close: while
 * changes are unsaved it asks first, and while an action runs it stays open.
 */
export function useGuardedOpen({
  open,
  defaultOpen = false,
  onOpenChange,
  dirty = false,
  locked = false,
}: GuardedOpenOptions) {
  const [inner, setInner] = useState(defaultOpen);
  const [asking, setAsking] = useState(false);
  const isOpen = open ?? inner;
  const state = useRef({ dirty, locked, controlled: open !== undefined, onOpenChange });
  state.current = { dirty, locked, controlled: open !== undefined, onOpenChange };

  const commit = useCallback((next: boolean) => {
    if (!state.current.controlled) setInner(next);
    state.current.onOpenChange?.(next);
  }, []);

  /**
   * Ask to open or close, as `onOpenChange` of a Base UI root. Closing may be held back, and Base
   * UI hears about it, so a sheet that was swiped goes back to its place.
   */
  const request = useCallback(
    (next: boolean, details?: { cancel: () => void }) => {
      if (!next && state.current.locked) return details?.cancel();
      if (!next && state.current.dirty) {
        setAsking(true);
        return details?.cancel();
      }
      commit(next);
    },
    [commit],
  );

  return {
    open: isOpen,
    request,
    /** Close at once, skipping the unsaved-changes question (after a save, for example). */
    close: useCallback(() => commit(false), [commit]),
    asking,
    keepEditing: useCallback(() => setAsking(false), []),
    discard: useCallback(() => {
      setAsking(false);
      commit(false);
    }, [commit]),
  };
}
