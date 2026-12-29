import type { ErrorComponentProps } from "@tanstack/react-router";
import { ErrorPage } from "@vera-ui/react";
import { type ReactElement, useEffect, useState } from "react";
import { Logo } from "./logo";

/** What Chromium, Firefox and Safari say when a file of the website isn't there, then Vite. */
const GONE = /dynamically imported module|Importing a module script failed|Unable to preload CSS/i;
const KEY = "vera-docs-loaded-again";

/**
 * After an update, a tab that was open before asks for files that are gone. Loading the page again
 * gets the new ones. Only once in half a minute, or a real mistake would load it forever.
 */
export function Broken({
  error,
  alone,
}: ErrorComponentProps & {
  /** The frame of the website is gone too. */
  alone?: boolean;
}): ReactElement | null {
  const gone = error instanceof Error && GONE.test(error.message);
  const [stay, setStay] = useState(!gone);
  useEffect(() => {
    if (stay) return;
    try {
      if (Date.now() - Number(sessionStorage.getItem(KEY)) < 30_000) return setStay(true);
      sessionStorage.setItem(KEY, String(Date.now()));
      window.location.reload();
    } catch {
      // Without a memory, nobody knows whether it has tried before.
      setStay(true);
    }
  }, [stay]);
  if (!stay) return null;
  const retry = () => window.location.reload();
  if (alone)
    return (
      <ErrorPage
        kind="error"
        onRetry={retry}
        brand={
          <>
            <Logo /> Vera UI
          </>
        }
      />
    );
  return (
    <div className="flex min-h-[calc(100dvh-var(--vera-layout-header-height))] items-center">
      <ErrorPage kind="error" onRetry={retry} />
    </div>
  );
}
