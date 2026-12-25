import { useCallback, useState } from "react";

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

/** State that is remembered in local storage under `key`, when there is one. */
export function useStored<T>(key: string | undefined, fallback: T): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => {
    const saved = readStored<T>(key);
    return saved === undefined ? fallback : saved;
  });
  const store = useCallback(
    (next: T) => {
      setValue(next);
      writeStored(key, next);
    },
    [key],
  );
  return [value, store];
}
