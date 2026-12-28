import type { ErrorComponentProps } from "@tanstack/react-router";
import { ErrorPage } from "@vera-ui/react";
import { type ReactElement, useEffect, useState } from "react";

/** What Chromium, Firefox and Safari say when a file of the website isn't there, then Vite. */
const GONE = /dynamically imported module|Importing a module script failed|Unable to preload CSS/i;
const KEY = "vera-docs-loaded-again";

/**
 * After an update, a tab that was open before asks for files that are gone. Loading the page again
 * gets the new ones. Only once in half a minute, or a real mistake would load it forever.
 */
export function Broken({ error }: ErrorComponentProps): ReactElement | null {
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
  return stay ? <ErrorPage kind="error" onRetry={() => window.location.reload()} /> : null;
}
