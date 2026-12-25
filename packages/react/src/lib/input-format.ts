import { useFormat } from "../formatted-value/format-provider";
import { resolveLocale } from "./locale";

/**
 * How a field writes and reads its number: in the app's language, and in the app's currency when
 * the format asks for money without saying which.
 */
export function useInputFormat(format?: Intl.NumberFormatOptions): {
  locale: string;
  format: Intl.NumberFormatOptions | undefined;
} {
  const { locale, currency } = useFormat();
  const money = format?.style === "currency" && !format.currency && currency;
  return { locale: resolveLocale(locale), format: money ? { ...format, currency } : format };
}
