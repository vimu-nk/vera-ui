import { type ReactElement, type ReactNode, useEffect } from "react";
import { Button } from "../button/button";
import { formatShortcut } from "../kbd/kbd";
import { kbdWords } from "../kbd/words";
import { cn } from "../lib/cn";
import { useIsApple } from "../lib/platform";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { saveBarWords } from "./words";

export interface SaveBarProps {
  /** True when the form has unsaved changes. The bar shows only then. */
  dirty: boolean;
  /** Called by the Save button and by Ctrl S. */
  onSave: () => void;
  /** Puts back what was saved last. */
  onDiscard: () => void;
  /** Shows a spinner on Save while it runs. */
  saving?: boolean;
  /** How many fields changed: "3 unsaved changes". */
  changes?: number;
  /** Your own words. @default "You have unsaved changes." */
  message?: ReactNode;
  /** @default "Save Changes" */
  saveLabel?: string;
  /** @default "Discard" */
  discardLabel?: string;
  /** Ask before leaving the page or closing the tab with unsaved changes. @default true */
  warnOnLeave?: boolean;
  /** Ctrl S (⌘ S on Apple) saves. @default true */
  saveShortcut?: boolean;
  /** fixed floats at the bottom of the window; sticky stays at the bottom of its container. @default "fixed" */
  position?: "fixed" | "sticky";
  className?: string;
}

/**
 * A bar that rises from the bottom when a form has unsaved changes, with Save and Discard.
 * It warns before the page is left, and Ctrl S saves, so long settings and HR forms are safe.
 */
export function SaveBar({
  dirty,
  onSave,
  onDiscard,
  saving = false,
  changes,
  message,
  saveLabel,
  discardLabel,
  warnOnLeave = true,
  saveShortcut = true,
  position = "fixed",
  className,
}: SaveBarProps): ReactElement | null {
  const words = useWords("saveBar", saveBarWords);
  useEffect(() => {
    if (!dirty || !warnOnLeave) return;
    const onLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty, warnOnLeave]);

  useEffect(() => {
    if (!dirty || !saveShortcut) return;
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (!saving) onSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dirty, saveShortcut, saving, onSave]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: other words are no news
  useEffect(() => {
    if (dirty) announce(words.unsaved);
  }, [dirty]);

  const apple = useIsApple();
  const keys = useWords("kbd", kbdWords);
  if (!dirty) return null;
  const text = message ?? (changes !== undefined ? words.unsavedCount(changes) : words.unsaved);
  return (
    <section
      aria-label={words.label}
      className={cn(
        "z-30 flex items-center gap-3 rounded-save-bar border border-save-bar-border bg-save-bar-background",
        "py-2 pr-2 pl-4 shadow-overlay animate-rise reduced-motion:animate-none",
        position === "fixed"
          ? "fixed bottom-[calc(1rem+var(--vera-shell-bottom,0px))] left-(--vera-shell-middle,50%) w-[min(40rem,calc(100vw-2rem))] -translate-x-1/2"
          : "sticky bottom-[calc(1rem+var(--vera-shell-bottom,0px))] w-full",
        className,
      )}
    >
      <span className="size-2 shrink-0 rounded-full bg-save-bar-marker" aria-hidden="true" />
      <p className="min-w-0 flex-1 type-body-compact-01 text-save-bar-text">{text}</p>
      <Button variant="ghost" size="sm" onClick={onDiscard} disabled={saving}>
        {discardLabel ?? words.discard}
      </Button>
      <Button
        size="sm"
        onClick={onSave}
        loading={saving}
        aria-keyshortcuts={saveShortcut ? (apple ? "Meta+S" : "Control+S") : undefined}
      >
        {saveLabel ?? words.save}
        {saveShortcut && (
          <span aria-hidden="true" className="ml-0.5 type-legal-01 opacity-90 max-md:hidden">
            {formatShortcut(["mod", "s"], apple, keys)}
          </span>
        )}
      </Button>
    </section>
  );
}
