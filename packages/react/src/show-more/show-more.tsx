import { CaretDown } from "@phosphor-icons/react";
import {
  Children,
  type ReactElement,
  type ReactNode,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { prefersReducedMotion } from "../lib/motion";
import { useWords } from "../lib/use-words";
import { showMoreWords } from "./words";

const TIMING = { duration: 240, easing: "cubic-bezier(0.2, 0, 0.2, 1)" } as const;

function Toggle({
  open,
  label,
  controls,
  onClick,
}: {
  open: boolean;
  label: string;
  controls: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-control py-1 type-body-compact-01 font-medium text-link-text",
        "underline-offset-[0.2em] hover:text-link-text-hover hover:underline",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
      )}
    >
      {label}
      <Icon
        icon={CaretDown}
        size={12}
        weight="bold"
        className={cn(
          "transition-[rotate] duration-moderate-01 reduced-motion:transition-none",
          open && "rotate-180",
        )}
      />
    </button>
  );
}

export interface ShowMoreProps {
  /** Text or anything else that may be long. */
  children: ReactNode;
  /** How many lines of text show at first. 0 hides it all behind the button. @default 3 */
  lines?: number;
  defaultOpen?: boolean;
  /** @default "Show More" */
  moreLabel?: string;
  /** @default "Show Less" */
  lessLabel?: string;
  className?: string;
}

/**
 * Folds long text after a few lines, fading out so it is clear there is more. When the text
 * fits there is no button.
 */
export function ShowMore({
  children,
  lines = 3,
  defaultOpen = false,
  moreLabel,
  lessLabel,
  className,
}: ShowMoreProps): ReactElement {
  const words = useWords("showMore", showMoreWords);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [folded, setFolded] = useState<number | null>(null);

  const measure = useCallback(() => {
    const el = inner.current;
    if (!el) return;
    const text = el.firstElementChild ?? el;
    const line = Number.parseFloat(getComputedStyle(text).lineHeight) || 20;
    const limit = Math.round(line * lines);
    setFolded(el.scrollHeight > limit + line * 0.5 ? limit : null);
  }, [lines]);
  useLayoutEffect(() => {
    measure();
    if (!inner.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(inner.current);
    return () => observer.disconnect();
  }, [measure]);

  const change = (next: boolean) => {
    const el = box.current;
    const full = inner.current?.scrollHeight ?? 0;
    setOpen(next);
    if (!el?.animate || folded === null || prefersReducedMotion(el)) return;
    const heights = [`${folded}px`, `${full}px`];
    el.animate(
      { height: next ? heights : heights.reverse(), overflow: ["hidden", "hidden"] },
      TIMING,
    );
  };
  const cut = !open && folded !== null;

  return (
    <div className={cn("min-w-0", className)}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: focus inside opens it, nothing to press */}
      <div
        ref={box}
        id={id}
        // Nothing can be focused where it cannot be seen: tabbing into the folded part opens it.
        onFocus={() => cut && lines > 0 && change(true)}
        inert={cut && lines === 0 ? true : undefined}
        style={
          cut
            ? {
                height: folded,
                overflow: "hidden",
                maskImage: lines > 0 ? "linear-gradient(#000 45%, transparent 105%)" : undefined,
              }
            : undefined
        }
      >
        <div ref={inner}>{children}</div>
      </div>
      {folded !== null && (
        <Toggle
          open={open}
          controls={id}
          label={open ? (lessLabel ?? words.less) : (moreLabel ?? words.more)}
          onClick={() => change(!open)}
        />
      )}
    </div>
  );
}

export interface ShowMoreListProps {
  /** One element for each row. */
  children: ReactNode;
  /** How many show at first. @default 5 */
  initial?: number;
  /** What the rows are, for the button: "Files" makes "Show 12 More Files". */
  noun?: string;
  /** Names the list for screen readers. */
  label?: string;
  /** @default "Show Less" */
  lessLabel?: string;
  /** Classes for the list. */
  listClassName?: string;
  className?: string;
}

/** The first few rows of a list, and a button that says exactly how many more there are. */
export function ShowMoreList({
  children,
  initial = 5,
  noun,
  label,
  lessLabel,
  listClassName,
  className,
}: ShowMoreListProps): ReactElement {
  const words = useWords("showMore", showMoreWords);
  const write = useCount();
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const rows = Children.toArray(children);
  // A button that reveals one row takes as much room as the row.
  const hidden = rows.length > initial + 1 ? rows.length - initial : 0;
  const shown = open || !hidden ? rows : rows.slice(0, initial);
  return (
    <div className={cn("min-w-0", className)}>
      <ul ref={list} id={id} aria-label={label} className={cn("flex flex-col", listClassName)}>
        {shown.map((row, index) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: the row inside keeps its own key
            key={index}
            tabIndex={index === initial && open ? -1 : undefined}
            className={cn(
              "min-w-0 outline-none",
              index >= initial && hidden > 0 && "animate-enter reduced-motion:animate-none",
            )}
          >
            {row}
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <Toggle
          open={open}
          controls={id}
          label={open ? (lessLabel ?? words.less) : words.moreOf(write(hidden), noun)}
          onClick={() => setOpen(!open)}
        />
      )}
    </div>
  );
}
