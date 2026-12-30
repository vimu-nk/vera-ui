import { ArrowUp } from "@phosphor-icons/react";
import { type ReactElement, type RefObject, useEffect, useRef, useState } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { focusTarget } from "../lib/focus-target";
import { prefersReducedMotion } from "../lib/motion";
import { useWords } from "../lib/use-words";
import { Tooltip } from "../tooltip/tooltip";
import { backToTopWords } from "./words";

export interface BackToTopProps {
  /** The part of the page that scrolls. Left out, the window. */
  scrollRef?: RefObject<HTMLElement | null>;
  /** How far down it appears, in screens. @default 1.5 */
  after?: number;
  /** @default "Back to Top" */
  label?: string;
  /** fixed sits on the screen; absolute in its container. @default "fixed" */
  position?: "fixed" | "absolute";
  className?: string;
}

const RADIUS = 18;
const LENGTH = 2 * Math.PI * RADIUS;

/**
 * A round button that appears after a screen or two of scrolling. The ring around it fills as
 * people get further down, so it also says how much is left.
 */
export function BackToTop({
  scrollRef,
  after = 1.5,
  label: given,
  position = "fixed",
  className,
}: BackToTopProps): ReactElement {
  const words = useWords("backToTop", backToTopWords);
  const label = given ?? words.label;
  const [shown, setShown] = useState(false);
  const ring = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const box = scrollRef?.current ?? null;
    const target: HTMLElement | Window = box ?? window;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = box ?? document.documentElement;
      const room = el.scrollHeight - el.clientHeight;
      setShown(el.scrollTop > el.clientHeight * after);
      const done = room > 0 ? Math.min(1, el.scrollTop / room) : 0;
      if (ring.current) ring.current.style.strokeDashoffset = String(LENGTH * (1 - done));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", onScroll);
    };
  }, [scrollRef, after]);

  const go = () => {
    const box = scrollRef?.current ?? null;
    (box ?? window).scrollTo({
      top: 0,
      behavior: prefersReducedMotion(box) ? "auto" : "smooth",
    });
    // The keyboard goes back up too.
    focusTarget(box ?? document.getElementById("main") ?? document.body);
  };

  return (
    <Tooltip content={label} side="left">
      <button
        type="button"
        aria-label={label}
        onClick={go}
        inert={!shown}
        className={cn(
          "right-6 bottom-6 z-(--vera-z-sticky) flex size-10 cursor-pointer items-center justify-center rounded-full border border-popover-border bg-back-to-top-background text-back-to-top-icon shadow-overlay",
          "outline-none transition-[opacity,translate,background-color] duration-moderate-01 ease-productive-standard hover:bg-back-to-top-background-hover",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus reduced-motion:transition-[opacity]",
          // Above a Bottom Navigation on phones.
          "max-md:right-4 max-md:bottom-20",
          !shown && "translate-y-3 opacity-0",
          position,
          className,
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 40 40"
          className="absolute inset-0 -rotate-90 fill-none"
        >
          <circle
            cx="20"
            cy="20"
            r={RADIUS}
            strokeWidth="2"
            className="stroke-back-to-top-ring-track"
          />
          <circle
            ref={ring}
            cx="20"
            cy="20"
            r={RADIUS}
            strokeWidth="2"
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH}
            className="stroke-back-to-top-ring"
          />
        </svg>
        <Icon icon={ArrowUp} size="sm" weight="bold" />
      </button>
    </Tooltip>
  );
}
