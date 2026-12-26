import { type ReactElement, useEffect, useState } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { loadingBarWords } from "./words";

export interface LoadingBarProps {
  /** True while the page or panel refreshes. */
  loading: boolean;
  /** For screen readers. @default "Loading" */
  label?: string;
  /** Milliseconds to wait before showing, so quick refreshes never flicker. @default 150 */
  delay?: number;
  className?: string;
}

/**
 * A thin bar along the top edge of a page or panel while it refreshes. The old content stays
 * visible underneath instead of blanking out. Put it inside a positioned container.
 */
export function LoadingBar({
  loading,
  label,
  delay = 150,
  className,
}: LoadingBarProps): ReactElement | null {
  const words = useWords("loadingBar", loadingBarWords);
  const [shown, setShown] = useState(false);
  const [finishing, setFinishing] = useState(false);
  useEffect(() => {
    if (loading) {
      setFinishing(false);
      const timer = setTimeout(() => setShown(true), delay);
      return () => clearTimeout(timer);
    }
    if (!shown) return;
    // Run to the end, then fade out, so the finish is visible.
    setFinishing(true);
    const timer = setTimeout(() => {
      setShown(false);
      setFinishing(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [loading, delay, shown]);

  if (!shown) return null;
  return (
    <div
      role="progressbar"
      aria-label={label ?? words.loading}
      aria-busy={!finishing}
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden",
        "transition-opacity duration-moderate-02",
        finishing && "opacity-0 delay-200",
        className,
      )}
    >
      <div
        className={cn(
          "h-full bg-loading-bar",
          finishing
            ? "w-full transition-[width] duration-moderate-01"
            : "w-2/5 animate-loading-bar reduced-motion:w-full reduced-motion:animate-pulse",
        )}
      />
    </div>
  );
}
