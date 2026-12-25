import { type ReactElement, type ReactNode, useState } from "react";
import { EmptyValue, type FormatValueOptions } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { RollingNumber } from "../rolling-number/rolling-number";

export interface LiveValueProps extends FormatValueOptions {
  /** A number rolls to its new value. Anything else, such as a name or a status, flashes once. */
  value: number | string | null | undefined;
  /** How words look, when they are more than the value itself. It flashes when `value` changes. */
  children?: ReactNode;
  /** What screen readers hear when there is no value. @default "Not set" */
  emptyLabel?: string;
  className?: string;
}

/**
 * A value that can change while people look at it: a total that follows what they type, or a
 * status that comes in from the server. Numbers roll and words flash, so nothing changes without
 * being seen. Nothing moves when the page opens.
 */
export function LiveValue({
  value,
  children,
  emptyLabel,
  className,
  ...format
}: LiveValueProps): ReactElement {
  if (children === undefined && typeof value === "number")
    return (
      <RollingNumber value={value} emptyLabel={emptyLabel} className={className} {...format} />
    );
  return (
    <Flash on={value} className={className}>
      {children ??
        (value === null || value === undefined || value === "" ? (
          <EmptyValue label={emptyLabel} />
        ) : (
          value
        ))}
    </Flash>
  );
}

function Flash({
  on,
  children,
  className,
}: {
  on: unknown;
  children: ReactNode;
  className?: string;
}): ReactElement {
  const [seen, setSeen] = useState({ on, times: 0 });
  if (!Object.is(seen.on, on)) setSeen({ on, times: seen.times + 1 });
  return (
    <span
      // A new key plays the flash again on every change.
      key={seen.times}
      className={cn(
        "rounded-tag",
        seen.times > 0 && "animate-flash-words reduced-motion:animate-none",
        className,
      )}
    >
      {children}
    </span>
  );
}
