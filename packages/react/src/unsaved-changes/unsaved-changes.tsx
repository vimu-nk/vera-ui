import { type ReactElement, useCallback, useEffect, useRef } from "react";
import { AlertDialog, AlertDialogContent, confirm } from "../alert-dialog/alert-dialog";
import { useWords } from "../lib/use-words";
import { unsavedChangesWords } from "./words";

/** The question, in the words of the app. */
function useWording() {
  const words = useWords("unsavedChanges", unsavedChangesWords);
  return {
    title: words.title,
    description: words.description,
    actionLabel: words.discard,
    cancelLabel: words.keepEditing,
    tone: "warning",
  } as const;
}

export interface UnsavedChangesDialogProps {
  open: boolean;
  /** Stay and keep the changes. */
  onKeepEditing: () => void;
  /** Leave and lose the changes. */
  onDiscard: () => void;
}

/**
 * Asks before leaving with unsaved edits: Keep Editing or Discard Changes. Dialog and Drawer
 * show it by themselves when given `dirty`; use it directly for anything else.
 */
export function UnsavedChangesDialog({
  open,
  onKeepEditing,
  onDiscard,
}: UnsavedChangesDialogProps): ReactElement {
  const wording = useWording();
  return (
    // Cancel, Escape and the action report through their own callbacks.
    <AlertDialog open={open}>
      <AlertDialogContent {...wording} onAction={onDiscard} onCancel={onKeepEditing} />
    </AlertDialog>
  );
}

/**
 * Guards a page with unsaved changes. While `dirty`, the browser asks before a refresh or
 * closing the tab, and the returned function asks (with `confirm()`) before your router
 * leaves: `if (await confirmLeave()) navigate(to)`. Resolves true at once when nothing is
 * unsaved.
 */
export function useUnsavedChanges(dirty: boolean): () => Promise<boolean> {
  const dirtiref = useRef(dirty);
  dirtiref.current = dirty;
  const wording = useRef<ReturnType<typeof useWording>>(null);
  wording.current = useWording();

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  return useCallback(
    async () => (dirtiref.current && wording.current ? confirm(wording.current) : true),
    [],
  );
}
