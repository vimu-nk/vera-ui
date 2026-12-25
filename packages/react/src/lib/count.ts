import { useCallback } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { resolveLocale } from "./locale";

/** A whole number with its thousands apart, as the app's language writes them: "1,284". */
export const writeCount = (count: number, locale?: string): string =>
  count.toLocaleString(resolveLocale(locale));

/** The same for a part that has no other use for the app's settings. */
export function useCount(): (count: number) => string {
  const { locale } = useFormat();
  return useCallback((count) => writeCount(count, locale), [locale]);
}
