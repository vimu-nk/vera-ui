import type { HTMLAttributes, ReactElement } from "react";
import { cn, tv, type VariantProps } from "../lib/cn";
import { useIsApple } from "../lib/platform";
import { useWords } from "../lib/use-words";
import { KEY_SIGNS } from "./key-signs";
import { kbdWords } from "./words";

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
        key: "h-5 bg-kbd-background text-kbd-text",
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

type Words = typeof kbdWords;
/**
 * Special keys: the sign on Apple devices, and the sign or the printed word elsewhere. `mod` is ⌘
 * on Apple devices and Ctrl elsewhere.
 */
const KEYS = {
  mod: ["⌘", "ctrlKey"],
  ctrl: ["⌃", "ctrlKey"],
  shift: ["⇧", "shiftKey"],
  alt: ["⌥", "altKey"],
  enter: ["↵", "enterKey"],
  backspace: ["⌫", "backspaceKey"],
  delete: ["⌦", "deleteKey"],
  escape: [null, "escapeKey"],
  tab: ["⇥", "tabKey"],
  up: ["↑", null],
  down: ["↓", null],
  left: ["←", null],
  right: ["→", null],
  space: [null, "spaceKey"],
} as const;

const special = (key: string) => {
  const name = key.toLowerCase();
  return Object.hasOwn(KEYS, name) ? (name as keyof typeof KEYS) : undefined;
};

function keyLabel(key: string, apple: boolean, words: Words): string {
  const name = special(key);
  if (!name) return key.length === 1 ? key.toUpperCase() : key;
  const [sign, printed] = KEYS[name];
  return (apple || !printed ? sign : null) ?? (printed ? words[printed] : "");
}

/**
 * The sign that is drawn on a key. Ctrl and Alt have one on Apple devices only, and Esc and Space
 * nowhere, because keyboards print a word there.
 */
function keySign(key: string, apple: boolean): keyof typeof KEY_SIGNS | undefined {
  const name = special(key);
  switch (name) {
    case "mod":
      return apple ? "command" : undefined;
    case "ctrl":
      return apple ? "control" : undefined;
    case "alt":
      return apple ? "option" : undefined;
    // The key that deletes forwards: the sign of Backspace, turned around.
    case "delete":
      return apple ? "backspace" : undefined;
    case "escape":
    case "space":
      return undefined;
    default:
      return name;
  }
}

/** Turns a key list into readable text, for example `["mod", "k"]` to "Ctrl+K" or "⌘K". */
export function formatShortcut(
  keys: readonly string[],
  apple = false,
  /** The words of the app, from `useWords("kbd", …)`. English when left out. */
  words: Words = kbdWords,
): string {
  return keys.map((key) => keyLabel(key, apple, words)).join(apple ? "" : "+");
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
 * definition fits every platform. Shift, Enter, Tab, Backspace and the arrows are drawn as signs.
 * Screen readers hear the full key names.
 */
export function Kbd({ keys, tone, className, ...rest }: KbdProps): ReactElement {
  const words = useWords("kbd", kbdWords);
  const apple = useIsApple();
  const styles = kbdStyles({ tone });
  const spoken = words.together(
    keys.map((key) => {
      const name = special(key);
      return name ? words[name] : keyLabel(key, false, words);
    }),
  );
  return (
    <kbd {...rest} className={styles.root({ class: className })}>
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true" className="contents">
        {keys.map((key, index) => {
          const sign = keySign(key, apple);
          return (
            // Keys can repeat (for example "g g"), so position is part of the key.
            // biome-ignore lint/suspicious/noArrayIndexKey: the list never reorders.
            <kbd key={`${key}-${index}`} className={cn(styles.key())}>
              {sign ? (
                <svg
                  viewBox="0 0 256 256"
                  fill="currentColor"
                  aria-hidden="true"
                  className={cn("size-3", special(key) === "delete" && "-scale-x-100")}
                >
                  <path d={KEY_SIGNS[sign]} />
                </svg>
              ) : (
                keyLabel(key, apple, words)
              )}
            </kbd>
          );
        })}
      </span>
    </kbd>
  );
}
