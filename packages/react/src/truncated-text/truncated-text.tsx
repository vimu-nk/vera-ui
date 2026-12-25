import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { Tooltip } from "../tooltip/tooltip";

export interface TruncatedTextProps {
  /** The whole text. */
  children: string;
  /** Lines to show before cutting. @default 1 */
  lines?: number;
  /**
   * Where to cut. `middle` keeps the end readable, for file names and IDs whose ending matters.
   * One line only. @default "end"
   */
  cut?: "end" | "middle";
  /** With `cut="middle"`, how many characters to keep at the end. @default 8 */
  keepEnd?: number;
  /**
   * Hover and focus show the whole text; a click or tap unfolds it in place. Turn off inside
   * links and buttons. @default true
   */
  interactive?: boolean;
  className?: string;
}

/**
 * Text that is cut to fit, with the rest one step away. When it fits, it is plain text: nothing
 * to focus and no tooltip.
 */
export function TruncatedText({
  children: text,
  lines = 1,
  cut = "end",
  keepEnd = 8,
  interactive = true,
  className,
}: TruncatedTextProps): ReactElement {
  const box = useRef<HTMLSpanElement>(null);
  const measured = useRef<HTMLSpanElement>(null);
  const [isCut, setCut] = useState(false);
  const [open, setOpen] = useState(false);

  const measure = useCallback(() => {
    const el = measured.current;
    if (!el) return;
    setCut(el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
  }, []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: new text needs a new measurement
  useLayoutEffect(() => {
    if (open) return;
    measure();
    if (!box.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [measure, text, lines, cut, open]);

  const active = interactive && (isCut || open);
  const toggle = () => {
    // Selecting text to copy it ends in a click too.
    if (window.getSelection()?.toString()) return;
    setOpen(!open);
  };
  const middle = cut === "middle" && text.length > keepEnd * 2;

  return (
    <Tooltip
      content={text}
      disabled={!isCut || open || !interactive}
      className="max-w-sm break-words"
    >
      <span
        ref={box}
        data-cut={isCut || undefined}
        {...hint(!interactive && isCut ? text : undefined)}
        {...(active
          ? {
              role: "button",
              tabIndex: 0,
              "aria-expanded": open,
              onClick: toggle,
              onKeyDown: (event: KeyboardEvent) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                setOpen(!open);
              },
            }
          : {})}
        className={cn(
          "block max-w-full min-w-0",
          active &&
            "cursor-pointer rounded-[2px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          className,
        )}
      >
        {open ? (
          <span className="block break-words">{text}</span>
        ) : middle ? (
          <>
            <span aria-hidden="true" className="flex">
              <span ref={measured} className="overflow-hidden text-ellipsis whitespace-pre">
                {text.slice(0, -keepEnd)}
              </span>
              <span className="shrink-0 whitespace-pre">{text.slice(-keepEnd)}</span>
            </span>
            <span className="sr-only select-none">{text}</span>
          </>
        ) : (
          <span
            ref={measured}
            className={cn("block", lines === 1 ? "truncate" : "overflow-hidden")}
            style={
              lines > 1
                ? ({
                    display: "-webkit-box",
                    WebkitBoxOrient: "vertical",
                    WebkitLineClamp: lines,
                  } as CSSProperties)
                : undefined
            }
          >
            {text}
          </span>
        )}
      </span>
    </Tooltip>
  );
}
