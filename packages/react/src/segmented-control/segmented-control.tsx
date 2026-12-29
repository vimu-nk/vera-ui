import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import {
  type ReactElement,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn, tv, type VariantProps } from "../lib/cn";
import { useCount } from "../lib/count";
import { hint } from "../lib/hint";

export const segmentedStyles = tv({
  slots: {
    root: [
      // The padding is the gap around the thumb, and the hairline. A column would stretch it without `w-fit`.
      "relative isolate inline-flex w-fit items-stretch rounded-segmented bg-segmented-track p-[calc(--spacing(0.5)+1px)]",
      // A hairline inside the edge, so the track reads on any surface in both themes.
      "shadow-[inset_0_0_0_1px_var(--vera-segmented-track-border)]",
    ],
    // The sliding thumb sits behind the chosen option and glides to the next one.
    thumb: [
      "absolute inset-y-[calc(--spacing(0.5)+1px)] left-0 -z-10 rounded-[calc(var(--vera-segmented-radius)-2px)]",
      "border border-segmented-thumb-border bg-segmented-thumb shadow-raised",
      "transition-[translate,width] duration-moderate-01 ease-productive-standard",
      "reduced-motion:transition-none",
    ],
    item: [
      "relative inline-flex min-w-0 flex-none cursor-pointer select-none items-center justify-center gap-1.5",
      "rounded-[calc(var(--vera-segmented-radius)-2px)] font-medium whitespace-nowrap text-segmented-text",
      "transition-colors duration-fast-02 ease-productive-standard hover:text-segmented-text-hover",
      "outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus",
      "data-[checked]:text-segmented-text-selected",
      "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
      "[&_svg]:shrink-0",
    ],
    count: "font-normal tabular-nums",
  },
  variants: {
    size: {
      sm: { root: "h-control-sm", item: "px-2 type-body-compact-01 [&_svg]:size-icon-sm" },
      md: { root: "h-control-md", item: "px-3 type-body-compact-01 [&_svg]:size-icon-sm" },
      lg: { root: "h-control-lg", item: "px-4 type-body-compact-02 [&_svg]:size-icon-md" },
    },
    // Each option is as wide as its own text; the spare room is shared out evenly.
    fullWidth: { true: { root: "flex w-full", item: "flex-auto" } },
  },
  defaultVariants: { size: "md" },
});

export interface SegmentedOption {
  /** What `onValueChange` gives back. Never shown. */
  value: string;
  /** Visible text in Title Case, or the screen reader label when `iconOnly`. */
  label: string;
  /** An icon before the label. */
  icon?: IconComponent;
  /** A count after the label, such as "Overdue 12". */
  count?: number;
  /** Turns off this option only. */
  disabled?: boolean;
}

export interface SegmentedControlProps extends VariantProps<typeof segmentedStyles> {
  /** Its height, the same as for Button. @default "md" */
  size?: VariantProps<typeof segmentedStyles>["size"];
  /** Fills the space it is in, such as a narrow panel or a phone screen. */
  fullWidth?: boolean;
  /** Two to five short options. For more, use a Select or Tabs. */
  options: readonly SegmentedOption[];
  /** The chosen value, when you control it. */
  value?: string;
  /** The first value, when the control keeps its own state. Defaults to the first option. */
  defaultValue?: string;
  /** Called with the new value as soon as somebody chooses. */
  onValueChange?: (value: string) => void;
  /** Names the control for screen readers, for example "Time Range". */
  "aria-label"?: string;
  /** The `id` of a heading or label that already names it on the page. */
  "aria-labelledby"?: string;
  /** Shows only icons; labels go to screen readers and tooltips. */
  iconOnly?: boolean;
  /** Turns the whole control off. One option can be off on its own as well. */
  disabled?: boolean;
  /** Form field name, so the choice is sent with a form. */
  name?: string;
  className?: string;
  /** Extra content after the options, rarely needed. */
  children?: ReactNode;
}

/**
 * One choice out of a few, side by side, that changes a view at once: Day / Week / Month,
 * List / Board, All / Open / Closed. A thumb slides to the chosen option. It is a radio
 * group for assistive technology: Tab lands on the chosen option and arrow keys choose.
 */
export function SegmentedControl({
  options,
  value,
  defaultValue,
  onValueChange,
  size,
  fullWidth,
  iconOnly = false,
  disabled,
  name,
  className,
  children,
  ...aria
}: SegmentedControlProps): ReactElement {
  const write = useCount();
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value ?? "");
  const current = value ?? inner;
  const styles = segmentedStyles({ size, fullWidth });

  const rootRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; width: number } | null>(null);

  const measure = useCallback(() => {
    const root = rootRef.current;
    const pressed = root?.querySelector<HTMLElement>("[data-checked]");
    if (!root || !pressed) {
      setThumb(null);
      return;
    }
    setThumb({ x: pressed.offsetLeft, width: pressed.offsetWidth });
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when the choice or options change.
  useLayoutEffect(measure, [measure, current, options, size]);
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [measure]);

  return (
    <RadioGroup
      {...aria}
      ref={rootRef}
      name={name}
      value={current}
      disabled={disabled}
      onValueChange={(next) => {
        const chosen = String(next);
        if (value === undefined) setInner(chosen);
        onValueChange?.(chosen);
      }}
      className={styles.root({ class: className })}
    >
      {thumb && (
        <span
          aria-hidden="true"
          className={styles.thumb()}
          style={{ width: thumb.width, translate: `${thumb.x}px 0` }}
        />
      )}
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          aria-label={iconOnly ? option.label : undefined}
          {...hint(iconOnly ? option.label : undefined)}
          className={cn(styles.item(), !thumb && "data-[checked]:bg-segmented-thumb")}
        >
          {option.icon && <Icon icon={option.icon} />}
          {!iconOnly && option.label}
          {!iconOnly && option.count !== undefined && (
            <span className={styles.count()}>{write(option.count)}</span>
          )}
        </Radio.Root>
      ))}
      {children}
    </RadioGroup>
  );
}
