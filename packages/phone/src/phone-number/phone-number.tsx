import { Phone } from "@phosphor-icons/react";
import { CopyButton, Icon, useFormat } from "@vera-ui/react";
import { cn, hint, resolveLocale, useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { countryOf, findCountry } from "../lib/countries";
import { formatPhone, readStored } from "../lib/read-phone";
import { phoneWords } from "../words";

export interface PhoneNumberProps {
  /** The stored number: "+12125550123", or "+13125550123;ext=204". Any other text shows as it is. */
  value: string;
  /** What kind of number it is, in Title Case: "Mobile", "Front Desk". */
  label?: string;
  /**
   * "auto" writes numbers from the reader's own country the local way, and all others with their
   * country code. @default "auto"
   */
  format?: "auto" | "local" | "international";
  /** The reader's own country, as two letters. By default from their settings. */
  home?: string;
  /** Makes the number a link that starts a call. @default true */
  call?: boolean;
  /** Your own way to call, such as from the browser. The number is then a button. */
  onCall?: (value: string) => void;
  /** Adds a button that copies the number with its country code. @default true */
  copy?: boolean;
  /** Shows a phone icon in front. @default false */
  icon?: boolean;
  className?: string;
}

/**
 * A phone number in groups that are easy to read out, which starts a call when people press it.
 * Copy shows when people point at it or reach it with Tab, and always on touch screens. The
 * line with the label and the number never breaks inside the number.
 */
export function PhoneNumber({
  value,
  label,
  format = "auto",
  home,
  call = true,
  onCall,
  copy = true,
  icon = false,
  className,
}: PhoneNumberProps): ReactElement {
  const words = useWords("phone", phoneWords);
  const locale = resolveLocale(useFormat().locale);
  const read = readStored(value);
  const own = home ?? countryOf(locale);
  const shown =
    format === "international"
      ? formatPhone(value, { extension: false })
      : formatPhone(value, {
          home: format === "local" ? read?.country : own,
          extension: false,
        });
  const place = findCountry(read?.country, locale)?.name;
  const known = Boolean(read?.value);
  const look = cn(
    "whitespace-nowrap text-start font-medium tabular-nums",
    known && (call || onCall)
      ? [
          "cursor-pointer rounded-[2px] text-link-text underline-offset-[0.2em] hover:underline",
          "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
        ]
      : "text-text-primary",
  );
  const more = known ? hint(`${formatPhone(value, { words })}${place ? `, ${place}` : ""}`) : {};
  return (
    <span
      className={cn(
        "group/phone inline-flex min-h-control-sm min-w-0 max-w-full items-center gap-1",
        className,
      )}
    >
      {icon && <Icon icon={Phone} size="sm" className="me-1 shrink-0 text-text-secondary" />}
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 type-body-compact-01">
        {label && <span className="text-text-secondary">{label}</span>}
        {known && onCall ? (
          <button
            type="button"
            aria-label={words.call(shown)}
            onClick={() => onCall(value)}
            className={look}
            {...more}
          >
            {shown}
          </button>
        ) : known && call ? (
          <a href={`tel:${value}`} aria-label={words.call(shown)} className={look} {...more}>
            {shown}
          </a>
        ) : (
          <span className={look} {...more}>
            {shown}
          </span>
        )}
        {read?.extension && (
          <span className="whitespace-nowrap text-text-secondary tabular-nums">
            {words.withExtension(read.extension)}
          </span>
        )}
      </span>
      {copy && known && (
        <CopyButton
          iconOnly
          size="sm"
          label={words.copy(label)}
          value={formatPhone(value, { words })}
          className="opacity-0 transition-opacity duration-fast-02 focus-visible:opacity-100 group-hover/phone:opacity-100 pointer-coarse:opacity-100"
        />
      )}
    </span>
  );
}
