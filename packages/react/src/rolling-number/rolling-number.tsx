import { type ReactElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useFormat } from "../formatted-value/format-provider";
import {
  EmptyValue,
  type FormatValueOptions,
  formatParts,
  formatValue,
} from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { prefersReducedMotion, springEasing } from "../lib/motion";
import { merge, type Piece, toPieces } from "./pieces";
import { rest, stop, turn, type Wheel } from "./wheels";

export interface RollingNumberProps extends FormatValueOptions {
  /** The number now. Give it a new one and the digits that changed roll to it. */
  value: number | null | undefined;
  /**
   * Rolls up from this number the first time people see it, for a headline worth a moment. By
   * default nothing moves when the page opens, only when the value changes.
   */
  startFrom?: number;
  /** What screen readers hear when there is no value. @default "Not set" */
  emptyLabel?: string;
  className?: string;
}

/**
 * A number that turns like the counter on a machine: each digit sits on its own wheel, the units
 * lead, and the wheels turn forwards when the number grows and backwards when it falls. A new
 * value can arrive while they still turn. It stays still for people who prefer reduced motion.
 */
export function RollingNumber({
  value,
  startFrom,
  emptyLabel,
  className,
  ...options
}: RollingNumberProps): ReactElement {
  const settings = useFormat();
  const box = useRef<HTMLSpanElement>(null);
  const [waiting, setWaiting] = useState(startFrom !== undefined);
  useEffect(() => {
    if (!waiting || !box.current) return;
    const seen = new IntersectionObserver(([entry]) => entry?.isIntersecting && setWaiting(false));
    seen.observe(box.current);
    return () => seen.disconnect();
  }, [waiting]);

  if (value === null || value === undefined || Number.isNaN(value)) {
    return <EmptyValue label={emptyLabel} className={className} />;
  }
  return (
    <span ref={box} className={cn("inline-block whitespace-nowrap tabular-nums", className)}>
      <span className="sr-only">{formatValue(value, options, settings)}</span>
      <Counter
        value={waiting ? (startFrom as number) : value}
        pieces={toPieces(formatParts(waiting ? (startFrom as number) : value, options, settings))}
      />
    </span>
  );
}

function Counter({ value, pieces }: { value: number; pieces: Piece[] }): ReactElement {
  const text = pieces.map((piece) => piece.text).join("");
  const [now, setNow] = useState({ text, value, up: true, list: pieces });
  let shown = now;
  if (now.text !== text) {
    shown = {
      text,
      value,
      up: value >= now.value,
      list: merge(now.list, pieces),
    };
    setNow(shown);
  }
  return (
    <span aria-hidden="true" className="select-none">
      {shown.list.map((piece) => (
        <Place
          key={piece.key}
          piece={piece}
          up={shown.up}
          onGone={() =>
            setNow((was) => ({
              ...was,
              list: was.list.filter((each) => !(each.key === piece.key && each.leaving)),
            }))
          }
        />
      ))}
    </span>
  );
}

const OPEN = springEasing(170, 26);
const FACE = "absolute inset-0 text-center";

/** One place in the number: a wheel for a digit, or a plain sign. Opens and closes sideways. */
function Place({
  piece,
  up,
  onGone,
}: {
  piece: Piece;
  up: boolean;
  onGone: () => void;
}): ReactElement {
  const { digit, text, fresh, leaving, place } = piece;
  const cell = useRef<HTMLSpanElement>(null);
  const upper = useRef<HTMLSpanElement>(null);
  const lower = useRef<HTMLSpanElement>(null);
  // The wheel writes its own digits from here on; React only draws the first.
  const [first] = useState(digit);
  const wheel = useRef<Wheel>(null);
  const gone = useRef(onGone);
  gone.current = onGone;

  useLayoutEffect(() => {
    if (digit === null) return;
    // A place that has just opened rolls in from an empty face.
    const start = fresh ? digit + (up ? -1 : 1) : (first ?? 0);
    let empty = Boolean(fresh);
    const face = (at: number) => (empty && at === start ? "" : String(((at % 10) + 10) % 10));
    wheel.current ??= {
      at: start,
      to: start,
      speed: 0,
      wait: 0,
      draw: (at) => {
        const base = Math.floor(at);
        const part = at - base;
        if (Math.abs(at - start) >= 1) empty = false;
        if (!upper.current || !lower.current) return;
        upper.current.textContent = face(base);
        lower.current.textContent = face(base + 1);
        upper.current.style.transform = `translateY(${-part * 100}%)`;
        lower.current.style.transform = `translateY(${(1 - part) * 100}%)`;
      },
    };
    const here = wheel.current;
    here.draw(here.at);
    turn(here, digit, up, Math.min(place * 0.025, 0.15));
    if (prefersReducedMotion(cell.current)) rest(here);
  }, [digit, up, place, first, fresh]);

  useLayoutEffect(
    () => () => {
      if (wheel.current) stop(wheel.current);
      wheel.current = null;
    },
    [],
  );

  useLayoutEffect(() => {
    const element = cell.current;
    if (!element || !(fresh || leaving)) return;
    if (prefersReducedMotion(element)) {
      if (leaving) gone.current();
      return;
    }
    const full = `${element.getBoundingClientRect().width}px`;
    const move = element.animate(
      { width: leaving ? [full, "0px"] : ["0px", full] },
      {
        duration: OPEN.ms * 0.6,
        easing: OPEN.easing,
        fill: leaving ? "forwards" : "none",
      },
    );
    if (leaving) move.onfinish = () => gone.current();
    return () => move.cancel();
  }, [fresh, leaving]);

  return (
    <span ref={cell} className="relative inline-block [clip-path:inset(0)] whitespace-pre">
      {digit === null ? (
        text
      ) : (
        <>
          {/* Holds the width and the line the text stands on. */}
          <span className="invisible">0</span>
          <span ref={upper} className={FACE}>
            {first}
          </span>
          <span ref={lower} style={{ transform: "translateY(100%)" }} className={FACE} />
        </>
      )}
    </span>
  );
}
