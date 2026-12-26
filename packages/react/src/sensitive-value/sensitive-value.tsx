import { Eye, EyeSlash } from "@phosphor-icons/react";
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
import { CopyButton } from "../copy-button/copy-button";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { prefersReducedMotion } from "../lib/motion";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { Tooltip } from "../tooltip/tooltip";
import { sensitiveValueWords } from "./words";

export interface SensitiveValueProps {
  /** What it is, in Title Case: "Salary", "Bank Account". Names the button. */
  label: string;
  /** The value, when the page already holds it. Prefer `load` for anything truly private. */
  value?: ReactNode;
  /**
   * Fetches the value only when someone asks, so it is never in the page before that. Your
   * server can check their access and keep a record. Throw to say it could not be shown.
   */
  load?: () => Promise<ReactNode>;
  /** The ending that may always show, to tell two apart: "4471". */
  ending?: string;
  /** Hides it again after this many milliseconds. 0 keeps it until people hide it. @default 20000 */
  hideAfter?: number;
  /** Adds a Copy button while the value shows. */
  copyText?: string;
  /** Called when it is shown, for your own record of who looked. */
  onReveal?: () => void;
  /** Called when it is hidden again. */
  onHide?: () => void;
  /** False when this person may not see it: the value stays masked, with no button. @default true */
  canReveal?: boolean;
  className?: string;
}

type State = "hidden" | "loading" | "shown" | "failed";

const SWAP = 240;
// Even in and out, so the edge can be followed.
const EASING = "cubic-bezier(0.45, 0, 0.35, 1)";

/**
 * A salary, ID or bank number that stays masked until someone asks to see it. A ring around the
 * eye runs down, then dots wipe back over the value. It hides at once, with no transition, when
 * people leave the browser tab.
 */
export function SensitiveValue({
  label,
  value,
  load,
  ending,
  hideAfter = 20_000,
  copyText,
  onReveal,
  onHide,
  canReveal = true,
  className,
}: SensitiveValueProps): ReactElement {
  const words = useWords("sensitiveValue", sensitiveValueWords);
  const [state, setState] = useState<State>("hidden");
  const [loaded, setLoaded] = useState<ReactNode>(null);
  // A slow answer that arrives after the part has gone, or was asked again, is dropped.
  const request = useRef(0);
  const saved = useRef(onHide);
  saved.current = onHide;

  /* The value and the dots trade places: an edge wipes one into the other, and the width glides. */
  const box = useRef<HTMLSpanElement>(null);
  const old = useRef<HTMLSpanElement>(null);
  const width = useRef<number | null>(null);
  const [leaving, setLeaving] = useState<"value" | "dots" | null>(null);

  /** Remembers the room taken now, for the glide. False when nothing should move. */
  const swap = useCallback((out: "value" | "dots") => {
    const el = box.current;
    if (!el?.animate || document.hidden || prefersReducedMotion(el)) {
      setLeaving(null);
      return false;
    }
    width.current = el.getBoundingClientRect().width;
    setLeaving(out);
    return true;
  }, []);

  useLayoutEffect(() => {
    const el = box.current;
    if (!leaving || !el) return;
    const done = () => {
      setLeaving(null);
      if (leaving === "value") setLoaded(null);
    };
    const from = width.current ?? 0;
    const to = el.getBoundingClientRect().width;
    const timing = { duration: SWAP, easing: EASING };
    // One edge crosses both: behind it the new text, ahead of it the old, never one on the other.
    const moves = [
      el.animate({ width: [`${from}px`, `${to}px`] }, timing),
      el.lastElementChild?.animate(
        { clipPath: ["inset(-2px 100% -2px 0)", "inset(-2px 0% -2px 0)"] },
        timing,
      ),
      old.current?.animate(
        { clipPath: ["inset(-2px 0 -2px 0px)", `inset(-2px 0 -2px ${to}px)`] },
        { ...timing, fill: "forwards" },
      ),
    ];
    // A timer, not the animation's own end, so the value always leaves the page.
    const timer = window.setTimeout(done, SWAP);
    return () => {
      window.clearTimeout(timer);
      for (const move of moves) move?.cancel();
    };
  }, [leaving]);

  const hide = useCallback(() => {
    if (!swap("value")) setLoaded(null);
    setState("hidden");
    saved.current?.();
  }, [swap]);

  useEffect(
    () => () => {
      request.current += 1;
    },
    [],
  );

  useEffect(() => {
    if (state !== "shown" && leaving !== "value") return;
    const timer =
      state === "shown" && hideAfter > 0 ? window.setTimeout(hide, hideAfter) : undefined;
    const onVisibility = () => {
      if (!document.hidden) return;
      if (state === "shown") hide();
      else swap("value");
      setLoaded(null);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [state, leaving, hideAfter, hide, swap]);

  const reveal = async () => {
    if (load) {
      request.current += 1;
      const mine = request.current;
      setState("loading");
      try {
        const next = await load();
        if (mine !== request.current) return;
        setLoaded(next);
      } catch {
        if (mine !== request.current) return;
        setState("failed");
        announce(words.notShown(label));
        return;
      }
    }
    swap("dots");
    setState("shown");
    announce(words.shown(label, hideAfter > 0 ? Math.round(hideAfter / 1000) : undefined));
    onReveal?.();
  };

  const shown = state === "shown";
  const [tip, action] = shown
    ? [words.hide, words.hideNamed]
    : state === "failed"
      ? [words.tryAgain, words.tryAgainNamed]
      : [words.show, words.showNamed];
  const content = load ? loaded : value;
  const dots = (
    <span className="inline-flex items-center gap-1">
      <span aria-hidden="true" className="tracking-[0.12em] text-sensitive-mask">
        ••••
      </span>
      {ending && <span className="tabular-nums">{ending}</span>}
    </span>
  );
  return (
    <span className={cn("inline-flex max-w-full items-center gap-1", className)}>
      <span
        ref={box}
        className={cn("relative inline-flex min-w-0 max-w-full", leaving && "overflow-x-clip")}
      >
        {leaving && (
          <span
            ref={old}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-0 inline-flex items-center whitespace-nowrap tabular-nums select-none"
          >
            {leaving === "value" ? content : dots}
          </span>
        )}
        {shown ? (
          <span
            data-sensitive="shown"
            // No "…" while the room for it is still growing.
            className={cn(
              "tabular-nums",
              leaving ? "shrink-0 whitespace-nowrap" : "min-w-0 truncate",
            )}
          >
            {content}
          </span>
        ) : (
          <span data-sensitive="hidden" className="inline-flex items-center whitespace-nowrap">
            {dots}
            <span className="sr-only">{words.hidden(label, ending)}</span>
          </span>
        )}
      </span>
      {canReveal && (
        <Tooltip content={tip}>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            loading={state === "loading"}
            aria-label={action(label)}
            onClick={shown ? hide : reveal}
            className="-my-1 size-6 rounded-full"
          >
            {(shown || leaving === "value") && hideAfter > 0 && (
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 size-full! -rotate-90 fill-none transition-opacity duration-moderate-01",
                  !shown && "opacity-0",
                )}
                strokeWidth="1.5"
              >
                <circle cx="12" cy="12" r="11" className="stroke-sensitive-ring-track" />
                <circle
                  cx="12"
                  cy="12"
                  r="11"
                  pathLength={1}
                  className="animate-drain stroke-sensitive-ring [stroke-dasharray:1] reduced-motion:animate-none"
                  style={{ "--drain": `${hideAfter}ms` } as CSSProperties}
                />
              </svg>
            )}
            {state !== "loading" && <Icon icon={shown ? EyeSlash : Eye} size="sm" />}
          </Button>
        </Tooltip>
      )}
      {shown && copyText !== undefined && (
        <CopyButton
          iconOnly
          size="sm"
          label={words.copy(label)}
          value={copyText}
          className="-my-1 size-6"
        />
      )}
      {state === "failed" && <span className="type-helper-01 text-text-error">{words.failed}</span>}
    </span>
  );
}
