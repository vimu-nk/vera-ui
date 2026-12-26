import { useEffect, useSyncExternalStore } from "react";

type Flags = typeof import("country-flag-icons/react/3x2");

/** Undefined until they arrive, and null when they could not be loaded. */
let flags: Flags | null | undefined;
let loading = false;
const waiting = new Set<() => void>();

const tell = (next: Flags | null) => {
  flags = next;
  loading = false;
  for (const each of waiting) each();
};
const load = () => {
  if (flags || loading) return;
  loading = true;
  // Loaded only when a part shows flags, so apps with letters never download them.
  import("country-flag-icons/react/3x2").then(tell, () => tell(null));
};
const watch = (changed: () => void) => {
  waiting.add(changed);
  return () => {
    waiting.delete(changed);
  };
};

/** Every flag, once they are here. All parts on a page share one download. */
export function useFlags(wanted: boolean): Flags | null | undefined {
  useEffect(() => {
    if (wanted) load();
  }, [wanted]);
  return useSyncExternalStore(
    watch,
    () => flags,
    () => undefined,
  );
}
