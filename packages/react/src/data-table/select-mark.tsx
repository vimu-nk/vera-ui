import type { ReactElement } from "react";
import { Checkbox } from "../checkbox/checkbox";
import { cn } from "../lib/cn";

/** What chooses a row: a checkbox, or a circle when only one row can be chosen. */
export function SelectMark({
  one,
  group,
  label,
  checked,
  some = false,
  disabled,
  onChange,
  className,
}: {
  one: boolean;
  /** Ties the circles of one table together, so arrow keys move between them. */
  group: string;
  label: string;
  checked: boolean;
  some?: boolean;
  disabled: boolean;
  onChange: (on: boolean, range: boolean) => void;
  className?: string;
}): ReactElement {
  if (!one)
    return (
      <Checkbox
        aria-label={label}
        checked={checked}
        indeterminate={some && !checked}
        disabled={disabled}
        onCheckedChange={(on, details) =>
          onChange(on, (details.event as globalThis.MouseEvent).shiftKey ?? false)
        }
        className={cn("align-middle", className)}
      />
    );
  return (
    <input
      type="radio"
      name={group}
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onChange={() => onChange(true, false)}
      className={cn(
        "relative m-0 inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border border-choice-border bg-choice-background align-middle",
        "transition-[background-color,border-color] duration-fast-02 hover:border-choice-border-hover",
        "checked:border-choice-background-checked checked:bg-choice-background-checked",
        "after:block after:size-1.5 after:scale-0 after:rounded-full after:bg-choice-mark after:transition-[scale] after:duration-moderate-01 checked:after:scale-100 reduced-motion:after:transition-none",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        "disabled:cursor-not-allowed disabled:opacity-40",
        "before:absolute before:-inset-1 before:content-['']",
        className,
      )}
    />
  );
}
