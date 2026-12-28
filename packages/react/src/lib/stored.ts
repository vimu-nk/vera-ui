import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useState,
  useSyncExternalStore,
} from "react";

/**
 * What is kept in local storage under `key`, or undefined. Even asking for the storage throws where
 * a browser or a frame doesn't allow it, so every part goes through here.
 */
export function readStored<T>(key: string | undefined): T | undefined {
  if (!key || typeof window === "undefined") return undefined;
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? undefined : (JSON.parse(saved) as T);
  } catch {
    return undefined;
  }
}

/** Keeps a value in local storage under `key`. Null or undefined takes it away. */
export function writeStored(key: string | undefined, value: unknown): void {
  if (!key) return;
  try {
    if (value === undefined || value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or switched off. The choice then lasts until the page closes.
  }
}

const never = () => () => {};

/**
 * False on a server and while React takes over its page, true from then on. A page that React
 * draws in the browser from the start is true at once.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}

/**
 * State that starts with what is in the browser's storage. A server can't know that, so its page
 * starts with `first`, and so does the browser until it has taken the page over. Otherwise the two
 * don't match and React complains.
 */
export function useSavedState<T>(saved: () => T, first: () => T): [T, Dispatch<SetStateAction<T>>] {
  const hydrated = useHydrated();
  const [ready, setReady] = useState(hydrated);
  const [value, setValue] = useState<T>(hydrated ? saved : first);
  if (hydrated && !ready) {
    setReady(true);
    setValue(() => saved());
  }
  return [value, setValue];
}

/** State that is remembered in local storage under `key`, when there is one. */
export function useStored<T>(key: string | undefined, fallback: T): [T, (next: T) => void] {
  const [value, setValue] = useSavedState<T>(
    () => {
      const saved = readStored<T>(key);
      return saved === undefined ? fallback : saved;
    },
    () => fallback,
  );
  const store = useCallback(
    (next: T) => {
      setValue(next);
      writeStored(key, next);
    },
    [key, setValue],
  );
  return [value, store];
}
