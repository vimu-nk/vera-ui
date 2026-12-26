import { Popover as BasePopover } from "@base-ui/react/popover";
import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { cn } from "../lib/cn";
import { layer, smooth, springStyle } from "../lib/overlay";
import { useWords } from "../lib/use-words";
import { popoverSurface } from "../popover/popover";
import { popupMotion } from "../tooltip/tooltip";
import { featureTourWords } from "./words";

export interface TourStep {
  /** The element to point at: a CSS selector such as `[data-tour="filters"]`, or a function. */
  target: string | (() => Element | null);
  /** In Title Case: "Filter by Depot". */
  title: string;
  /** One or two sentences on what it does and why it helps. */
  body: ReactNode;
  /** Side of the element for the card. @default "bottom" */
  side?: "top" | "bottom" | "left" | "right";
}

/** Where a tour remembers that a person has seen it. By default, this browser's local storage. */
export interface TourSeenStore {
  isSeen: (id: string) => boolean;
  markSeen: (id: string) => void;
}

const localSeen: TourSeenStore = {
  isSeen: (id) => {
    try {
      return localStorage.getItem(`vera-tour:${id}`) === "seen";
    } catch {
      return false;
    }
  },
  markSeen: (id) => {
    try {
      localStorage.setItem(`vera-tour:${id}`, "seen");
    } catch {
      // Storage can be full or blocked; the tour may then show again, which is harmless.
    }
  },
};

export interface FeatureTourProps {
  /** Names the tour, so each person sees it once: "dashboard-2027". */
  id: string;
  /** What it shows, in this order. */
  steps: readonly TourStep[];
  /** Controlled open state. Leave out to start by itself for people who haven't seen it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Start by itself on first visit when uncontrolled. @default true */
  autoStart?: boolean;
  /** Called when the person reaches the end with Done. */
  onFinish?: () => void;
  /** Called when the person leaves early with Skip Tour or Escape. */
  onSkip?: () => void;
  /** Remember "seen" on your server instead of this browser, so it follows people across devices. */
  store?: TourSeenStore;
}

function find(target: TourStep["target"]): Element | null {
  return typeof target === "string" ? document.querySelector(target) : target();
}

const PAD = 6;

/**
 * Points out new or important parts of the screen, one step at a time. The page dims except
 * for the element being explained; the card offers Back, Next and Skip Tour. Each person sees
 * a tour once.
 */
export function FeatureTour({
  id,
  steps,
  open: openProp,
  onOpenChange,
  autoStart = true,
  onFinish,
  onSkip,
  store = localSeen,
}: FeatureTourProps): ReactElement | null {
  const words = useWords("featureTour", featureTourWords);
  const [innerOpen, setInnerOpen] = useState(false);
  const open = openProp ?? innerOpen;
  const [index, setIndex] = useState(0);
  const [anchor, setAnchor] = useState<Element | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const storeRef = useRef(store);
  storeRef.current = store;

  useEffect(() => {
    if (openProp === undefined && autoStart && !storeRef.current.isSeen(id)) setInnerOpen(true);
  }, [id, autoStart, openProp]);

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInnerOpen(next);
      onOpenChange?.(next);
      if (!next) setIndex(0);
    },
    [openProp, onOpenChange],
  );

  const end = (finished: boolean) => {
    storeRef.current.markSeen(id);
    setOpen(false);
    if (finished) onFinish?.();
    else onSkip?.();
  };

  const step = steps[index];

  // Find the step's element, bring it into view and follow it as the page moves.
  useLayoutEffect(() => {
    if (!open || !step) return;
    const el = find(step.target);
    setAnchor(el);
    if (!el) return;
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const measure = () => setRect(el.getBoundingClientRect());
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, step]);

  if (!step) return null;
  const last = index === steps.length - 1;

  const spot: CSSProperties | undefined = rect
    ? {
        ...springStyle(smooth),
        top: rect.top - PAD,
        left: rect.left - PAD,
        width: rect.width + PAD * 2,
        height: rect.height + PAD * 2,
      }
    : undefined;

  return (
    <BasePopover.Root
      open={open && Boolean(anchor)}
      modal
      onOpenChange={(next, details) => {
        if (next) return;
        // Clicks on the dimmed page do nothing: the tour ends only with Skip Tour, Done or Escape.
        if (details.reason === "outside-press") {
          details.cancel();
          return;
        }
        end(false);
      }}
    >
      <BasePopover.Portal>
        {/* The spotlight: everything outside the element is dimmed by one large shadow. */}
        <BasePopover.Backdrop
          className={cn(
            "fixed inset-0 transition-opacity duration-moderate-01",
            "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
            layer.popover,
          )}
        >
          {spot && (
            <div
              aria-hidden
              style={spot}
              className={cn(
                "pointer-events-none fixed rounded-container shadow-[0_0_0_9999px_var(--color-tour-scrim)]",
                "outline-2 outline-tour-ring outline-offset-0",
                "transition-[top,left,width,height] duration-(--vera-spring-ms) ease-(--vera-spring)",
                "reduced-motion:transition-none",
              )}
            />
          )}
        </BasePopover.Backdrop>
        <BasePopover.Positioner
          anchor={anchor}
          side={step.side ?? "bottom"}
          sideOffset={PAD + 8}
          collisionPadding={12}
          className={layer.popover}
        >
          <BasePopover.Popup
            initialFocus={true}
            className={cn(popoverSurface, "w-80 max-w-[calc(100vw-1.5rem)] p-4", popupMotion)}
          >
            <p className="mb-1 type-label-01 text-tour-step" aria-live="polite">
              {words.place(index + 1, steps.length)}
            </p>
            <BasePopover.Title className="type-heading-compact-02 text-popover-title">
              {step.title}
            </BasePopover.Title>
            <BasePopover.Description
              render={<div />}
              className="mt-1 type-body-compact-01 text-popover-text"
            >
              {step.body}
            </BasePopover.Description>
            <div className="mt-4 flex items-center gap-2">
              {!last && (
                <Button variant="ghost" size="sm" className="-ms-2" onClick={() => end(false)}>
                  {words.skip}
                </Button>
              )}
              <span className="flex-1" />
              {index > 0 && (
                <Button variant="secondary" size="sm" onClick={() => setIndex(index - 1)}>
                  {words.back}
                </Button>
              )}
              <Button size="sm" onClick={() => (last ? end(true) : setIndex(index + 1))}>
                {last ? words.done : words.next}
              </Button>
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

export interface BeaconProps {
  /** Says what is new, for screen readers and as a tooltip: "New: Bulk Edit". */
  label: string;
  onClick?: () => void;
  className?: string;
}

/**
 * A small pulsing dot on something new. Place it on the corner of the feature; clicking it
 * usually starts a FeatureTour or opens an Info Tip. Remove it once the person has seen it.
 */
export function Beacon({ label, onClick, className }: BeaconProps): ReactElement {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        // 24px to tap, and only the inner 16px in sight.
        "relative -m-1 inline-flex size-6 cursor-pointer items-center justify-center rounded-full outline-none",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute inset-1 animate-ping rounded-full bg-tour-beacon-halo opacity-40 reduced-motion:animate-none"
      />
      <span
        aria-hidden
        className="relative size-2.5 rounded-full bg-tour-beacon ring-2 ring-background"
      />
    </button>
  );
}
