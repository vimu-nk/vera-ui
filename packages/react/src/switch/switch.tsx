import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { type ReactElement, type ReactNode, useId } from "react";
import { cn, tv } from "../lib/cn";
import { bouncy } from "../lib/motion";

const switchStyles = tv({
  slots: {
    track: [
      "group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-switch p-0.5",
      "bg-switch-track-off transition-[background-color] duration-fast-02 ease-productive-standard",
      "hover:bg-switch-track-off-hover data-[checked]:bg-switch-track-on data-[checked]:hover:bg-switch-track-on-hover",
      "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
      "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
      "before:absolute before:-inset-1 before:content-['']",
    ],
    thumb: [
      "flex items-center justify-center rounded-switch bg-switch-thumb text-switch-thumb-icon shadow-raised",
      "transition-[translate] reduced-motion:transition-none",
    ],
    check: "opacity-0 transition-opacity duration-fast-02 group-data-[checked]/switch:opacity-100",
  },
  variants: {
    size: {
      sm: { track: "h-4 w-7", thumb: "size-3 data-[checked]:translate-x-3", check: "size-2" },
      md: { track: "h-5 w-9", thumb: "size-4 data-[checked]:translate-x-4", check: "size-2.5" },
    },
  },
  defaultVariants: { size: "md" },
});

export interface SwitchProps extends Omit<BaseSwitch.Root.Props, "className" | "children"> {
  /** What it turns on, in Title Case: "Overtime Alerts". */
  label?: ReactNode;
  /** More detail, in a full sentence. */
  description?: ReactNode;
  /** Label before or after the switch. Settings lists read best with the label first. @default "end" */
  labelPosition?: "start" | "end";
  /** @default "md" */
  size?: "sm" | "md";
  className?: string;
}

/**
 * Turns a setting on or off straight away, with no Save button. For choices that are saved
 * with a form, use a Checkbox. The thumb shows a check mark when on, so the state is not color alone.
 */
export function Switch({
  label,
  description,
  labelPosition = "end",
  size,
  className,
  ...rest
}: SwitchProps): ReactElement {
  const styles = switchStyles({ size });
  const descriptionId = useId();
  const control = (
    <BaseSwitch.Root
      {...rest}
      aria-describedby={description ? descriptionId : rest["aria-describedby"]}
      className={styles.track({
        // In the middle of the first line of the label.
        class:
          label === undefined
            ? className
            : size === "sm"
              ? "mt-[calc((1lh-1rem)/2)]"
              : "mt-[calc((1lh-1.25rem)/2)]",
      })}
    >
      <BaseSwitch.Thumb
        className={styles.thumb()}
        style={{ transitionTimingFunction: bouncy.easing, transitionDuration: `${bouncy.ms}ms` }}
      >
        <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className={styles.check()}>
          <path
            d="M2.5 6.5l2.2 2.2L9.5 3.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </BaseSwitch.Thumb>
    </BaseSwitch.Root>
  );
  if (label === undefined) return control;
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the Base UI switch inside is the control.
    <label
      className={cn(
        "inline-flex cursor-pointer items-start gap-3 type-body-compact-01 text-choice-label",
        "has-[[data-disabled]]:cursor-not-allowed has-[[data-disabled]]:text-input-text-disabled",
        labelPosition === "start" && "w-full flex-row-reverse justify-between",
        className,
      )}
    >
      {control}
      <span className="flex flex-col gap-0.5">
        <span>{label}</span>
        {description && (
          <span id={descriptionId} className="type-helper-01 text-choice-description">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
