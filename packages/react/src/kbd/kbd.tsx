import type { HTMLAttributes, ReactElement } from "react";
import { cn, tv, type VariantProps } from "../lib/cn";
import { useIsApple } from "../lib/platform";

export const kbdStyles = tv({
  slots: {
    root: "inline-flex items-center gap-0.5 align-middle",
    key: [
      "inline-flex min-w-5 items-center justify-center rounded-kbd px-1",
      "font-sans text-[0.75rem] leading-none font-medium tabular-nums",
    ],
  },
  variants: {
    tone: {
      default: {
        key: "h-5 border border-b-2 border-kbd-border bg-kbd-background text-kbd-text",
      },
      // On inverse surfaces such as tooltips: a faint outline in the text color.
      inverse: {
        key: "h-4 min-w-4 border border-current/30 px-0.5 text-[0.6875rem] text-tooltip-shortcut",
      },
      // Inside menus: plain text, right aligned by the menu.
      plain: { key: "h-4 min-w-0 px-0 text-menu-item-shortcut" },
    },
  },
  defaultVariants: { tone: "default" },
});

/** Spoken and shown names for special keys. `mod` is ⌘ on Apple devices and Ctrl elsewhere. */
const KEYS: Record<string, { apple: string; other: string; name: string }> = {
  mod: { apple: "⌘", other: "Ctrl", name: "Command or Control" },
  ctrl: { apple: "⌃", other: "Ctrl", name: "Control" },
  shift: { apple: "⇧", other: "Shift", name: "Shift" },
  alt: { apple: "⌥", other: "Alt", name: "Option or Alt" },
  enter: { apple: "↵", other: "Enter", name: "Enter" },
  backspace: { apple: "⌫", other: "Backspace", name: "Backspace" },
  delete: { apple: "⌦", other: "Del", name: "Delete" },
  escape: { apple: "Esc", other: "Esc", name: "Escape" },
  tab: { apple: "⇥", other: "Tab", name: "Tab" },
  up: { apple: "↑", other: "↑", name: "Up arrow" },
  down: { apple: "↓", other: "↓", name: "Down arrow" },
  left: { apple: "←", other: "←", name: "Left arrow" },
  right: { apple: "→", other: "→", name: "Right arrow" },
  space: { apple: "Space", other: "Space", name: "Space" },
};

function keyLabel(key: string, apple: boolean): string {
  const special = KEYS[key.toLowerCase()];
  if (special) return apple ? special.apple : special.other;
  return key.length === 1 ? key.toUpperCase() : key;
}

/** Turns a key list into readable text, for example `["mod", "k"]` to "Ctrl+K" or "⌘K". */
export function formatShortcut(keys: readonly string[], apple = false): string {
  return keys.map((key) => keyLabel(key, apple)).join(apple ? "" : "+");
}

export interface KbdProps
  extends Omit<HTMLAttributes<HTMLElement>, "children">,
    VariantProps<typeof kbdStyles> {
  /** "inverse" is for dark surfaces such as tooltips, "plain" for menus. @default "default" */
  tone?: VariantProps<typeof kbdStyles>["tone"];
  /**
   * The keys to press together, for example `["mod", "k"]`. Special names: mod, ctrl,
   * shift, alt, enter, backspace, delete, escape, tab, up, down, left, right, space.
   */
  keys: readonly string[];
}

/**
 * Shows a keyboard shortcut. `mod` becomes ⌘ on Apple devices and Ctrl elsewhere, so one
 * definition fits every platform. Screen readers hear the full key names.
 */
export function Kbd({ keys, tone, className, ...rest }: KbdProps): ReactElement {
  const apple = useIsApple();
  const styles = kbdStyles({ tone });
  const spoken = keys
    .map((key) => KEYS[key.toLowerCase()]?.name ?? keyLabel(key, false))
    .join(" plus ");
  return (
    <kbd {...rest} className={styles.root({ class: className })}>
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true" className="contents">
        {keys.map((key, index) => (
          // Keys can repeat (for example "g g"), so position is part of the key.
          // biome-ignore lint/suspicious/noArrayIndexKey: the list never reorders.
          <kbd key={`${key}-${index}`} className={cn(styles.key())}>
            {keyLabel(key, apple)}
          </kbd>
        ))}
      </span>
    </kbd>
  );
}
