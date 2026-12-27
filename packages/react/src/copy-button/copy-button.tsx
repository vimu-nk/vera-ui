import { Check, Copy, WarningCircle } from "@phosphor-icons/react";
import { type ReactElement, useCallback, useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "../button/button";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { Tooltip } from "../tooltip/tooltip";
import { copyButtonWords } from "./words";

/** What a button says after copying. The words stay while the tooltip fades out. */
interface Said {
  on: boolean;
  fine: boolean;
  words: string;
}

/** Remembers for a moment how copying went, for any button that copies something. */
export function useSaid(resetAfter = 2000): [Said, (fine: boolean, words: string) => void] {
  const [said, setSaid] = useState<Said>({ on: false, fine: true, words: "" });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const say = useCallback(
    (fine: boolean, words: string) => {
      setSaid({ on: true, fine, words });
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setSaid((now) => ({ ...now, on: false })), resetAfter);
    },
    [resetAfter],
  );
  return [said, say];
}

/** The button's own icon, and for a moment a check or a warning in its place. */
export function SaidIcon({ said, icon }: { said: Said; icon: IconComponent }): ReactElement {
  const state = !said.on ? "idle" : said.fine ? "copied" : "failed";
  return (
    // The key restarts the small pop-in each time the icon changes.
    <span
      key={state}
      className={cn("inline-flex", said.on && "animate-pop reduced-motion:animate-none")}
    >
      <Icon
        icon={{ idle: icon, copied: Check, failed: WarningCircle }[state]}
        weight={said.on ? "bold" : "regular"}
        // Buttons color their own icons, and this color says how it went.
        className={cn(
          state === "copied" && "text-support-success-icon!",
          state === "failed" && "text-support-danger-icon!",
        )}
      />
    </span>
  );
}

export interface CopyButtonProps
  extends Omit<
    ButtonProps,
    "children" | "onClick" | "onCopy" | "value" | "startIcon" | "endIcon" | "iconOnly"
  > {
  /** The text to copy, or a function that returns it when clicked. */
  value: string | (() => string);
  /** What it copies: "Copy", or "Copy Link" when there is more than one. @default "Copy" */
  label?: string;
  /** Shown for two seconds after copying. @default "Copied" */
  copiedLabel?: string;
  /** Shown when the browser blocks the clipboard. @default "Copy Failed" */
  failedLabel?: string;
  /** Only the icon, with the label as a tooltip. Good next to IDs and codes. */
  iconOnly?: boolean;
  /** How long the confirmation stays, in milliseconds. @default 2000 */
  resetAfter?: number;
  /** Called after the text is on the clipboard. */
  onCopy?: (text: string) => void;
}

/**
 * Copies text such as an ID, link or API key. The icon turns into a check and the label
 * says "Copied" for two seconds; screen readers hear it too.
 */
export function CopyButton({ value, onCopy, ...rest }: CopyButtonProps): ReactElement {
  const copy = async () => {
    const text = typeof value === "function" ? value() : value;
    try {
      await navigator.clipboard.writeText(text);
      onCopy?.(text);
      return true;
    } catch {
      return false;
    }
  };
  return <CopyAction {...rest} copy={copy} />;
}

/** The button of a Copy Button, for parts that copy something else than plain text. */
export function CopyAction({
  copy,
  quiet = false,
  label: given,
  copiedLabel,
  failedLabel,
  iconOnly = false,
  resetAfter,
  variant = iconOnly ? "ghost" : "secondary",
  size,
  ...rest
}: Omit<CopyButtonProps, "value" | "onCopy"> & {
  /** Copies, and says whether it worked. */
  copy: () => Promise<boolean>;
  /** Leaves it to `copy` to tell screen readers. */
  quiet?: boolean;
}): ReactElement {
  const words = useWords("copyButton", copyButtonWords);
  const label = given ?? words.copy;
  const [said, say] = useSaid(resetAfter);
  const [hinting, setHinting] = useState(false);
  const press = async () => {
    const done = copiedLabel ?? words.copied;
    const fine = await copy();
    say(fine, fine ? done : (failedLabel ?? words.failed));
  };

  const shown = said.on ? said.words : label;
  // The tooltip keeps its last words while it fades out, so "Copied" never turns back into the label.
  const open = hinting || said.on;
  const [tip, setTip] = useState(shown);
  if (open && tip !== shown) setTip(shown);
  const icon = <SaidIcon said={said} icon={Copy} />;

  const button = (
    <Button
      {...rest}
      variant={variant}
      size={size}
      iconOnly={iconOnly}
      aria-label={iconOnly ? label : undefined}
      onClick={press}
      startIcon={iconOnly ? undefined : icon}
    >
      {iconOnly ? icon : shown}
    </Button>
  );

  return (
    <>
      {iconOnly ? (
        <Tooltip content={open ? shown : tip} open={open} onOpenChange={setHinting}>
          {button}
        </Tooltip>
      ) : (
        button
      )}
      {!quiet && (
        <span role="status" className="sr-only">
          {said.on ? shown : ""}
        </span>
      )}
    </>
  );
}
