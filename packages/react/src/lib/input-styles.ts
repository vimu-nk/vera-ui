import { tv, type VariantProps } from "./cn";

/**
 * The box shared by every typed input: Text Input, Number Input, Search, Password, Select
 * and Combobox triggers, Date and Time inputs. The box takes the border and focus ring, so
 * icons, units and buttons inside it look like one control.
 */
export const inputBoxStyles = tv({
  slots: {
    box: [
      "group/input relative flex w-full min-w-0 items-center rounded-input border border-input-border",
      "bg-input-background text-input-text type-body-compact-01",
      // 16px text on touch screens, so phones do not zoom in when the field gets focus.
      "pointer-coarse:type-body-compact-02",
      "transition-[background-color,border-color] duration-fast-02 ease-productive-standard",
      "hover:border-input-border-hover hover:bg-input-background-hover",
      // The focus ring sits over the border, so the control does not shift. A button inside has its own.
      "has-[:focus-visible:not(button)]:outline-2 has-[:focus-visible:not(button)]:-outline-offset-1 has-[:focus-visible:not(button)]:outline-focus",
      "has-[[data-invalid]]:border-input-border-invalid",
      // A step button that stops at the limit does not turn the whole field off.
      "has-[:disabled:not([data-step])]:cursor-not-allowed has-[:disabled:not([data-step])]:border-input-border-disabled has-[:disabled:not([data-step])]:bg-input-background-disabled has-[:disabled:not([data-step])]:text-input-text-disabled",
      "has-[[data-disabled]:not([data-step])]:cursor-not-allowed has-[[data-disabled]:not([data-step])]:border-input-border-disabled has-[[data-disabled]:not([data-step])]:bg-input-background-disabled has-[[data-disabled]:not([data-step])]:text-input-text-disabled",
      "has-[[data-readonly]]:bg-transparent has-[:read-only]:hover:bg-input-background",
    ],
    input: [
      "h-full min-w-0 flex-1 self-stretch bg-transparent text-inherit outline-none",
      "placeholder:text-input-placeholder disabled:cursor-not-allowed",
      "[&::-webkit-search-cancel-button]:appearance-none",
    ],
    icon: "flex shrink-0 items-center text-input-icon [&_svg]:size-icon-sm",
    affix: "flex shrink-0 items-center text-input-affix-text select-none",
  },
  variants: {
    size: {
      sm: { box: "h-control-sm gap-1.5 px-2", icon: "", affix: "" },
      md: { box: "h-control-md gap-2 px-3", icon: "", affix: "" },
      lg: { box: "h-control-lg gap-2 px-3", icon: "[&_svg]:size-icon-md", affix: "" },
    },
  },
  defaultVariants: { size: "md" },
});

/**
 * A field with chips in it. The same space on all sides, and one row of chips is as high as every
 * other field.
 */
export const chipFieldClass = "h-auto min-h-control-md py-1.25 ps-1.25";

/** One chip in such a field. Larger for a thumb. */
export const fieldChipClass =
  "flex h-5 items-center gap-0.5 rounded-chip bg-chip-background ps-1.75 type-label-01 text-chip-text pointer-coarse:h-6";

/** The button in a chip that takes it away. */
export const chipRemoveClass = "hover:bg-chip-remove-hover pointer-coarse:size-6";

/**
 * The place to type after the chips. It is as wide as its text, so long text moves to a line of its
 * own, and it takes what is left of the line. While nobody types, it needs no room: a full row of
 * chips has no empty line below. The placeholder has to be a space then, not nothing. It keeps 2 px
 * from the last chip, so that nobody hits it instead of the button there.
 * Browsers before June 2026 may not know `field-sizing`. They keep a fixed room.
 */
export const chipInputClass = [
  "h-5 min-w-16 max-w-full ps-1.75 pointer-coarse:h-6",
  "supports-[field-sizing:content]:field-sizing-content supports-[field-sizing:content]:min-w-0 supports-[field-sizing:content]:flex-auto",
  "supports-[field-sizing:content]:not-focus:placeholder-shown:-ms-0.5 supports-[field-sizing:content]:not-focus:placeholder-shown:ps-0",
].join(" ");

export type InputSize = NonNullable<VariantProps<typeof inputBoxStyles>["size"]>;

/** A small square button inside an input: clear, show password, open calendar, steppers. */
export const inputActionStyles = tv({
  base: [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-control text-input-icon",
    "transition-colors duration-fast-01 hover:bg-button-ghost-background-hover hover:text-input-text",
    "active:bg-button-ghost-background-active",
    "outline-none focus-visible:outline-2 focus-visible:outline-focus",
    "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
    // A 24px touch target, even when the button looks smaller.
    "before:absolute before:-inset-0.5 before:content-['']",
  ],
  variants: {
    size: {
      sm: "size-5 [&_svg]:size-icon-xs",
      md: "size-6 [&_svg]:size-icon-sm",
      lg: "size-7 [&_svg]:size-icon-sm",
    },
  },
  defaultVariants: { size: "md" },
});

/**
 * Sizes a field to the answer it expects, as GOV.UK and Carbon advise: a ZIP code box looks
 * like a ZIP code, so people know what to type. `chars` is the longest expected answer; the
 * box then fits it plus its icons, units and buttons, and never grows past its container.
 */
export function inputWidth(chars: number | undefined): {
  box?: string;
  input?: string;
  style?: { width: string };
} {
  if (!chars) return {};
  return { box: "w-fit max-w-full", input: "flex-none", style: { width: `${chars + 1}ch` } };
}
