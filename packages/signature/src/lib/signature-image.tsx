import { cn, prefersReducedMotion, useWords } from "@vera-ui/react/kit";
import { type ReactElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import { signatureWords } from "../words";
import { inkBounds, inkPath } from "./ink";
import { measureName, type SignatureValue } from "./signature";

export interface SignatureImageProps {
  value: SignatureValue;
  /** What screen readers hear. @default "Signature" */
  label?: string;
  /** Writes itself once when it appears, in the rhythm it was signed in. */
  play?: boolean;
  /** Sets the height with a class such as `h-16`. It never grows wider than its place. */
  className?: string;
}

/** Longer signatures are written faster, so nobody waits. */
const LONGEST = 1400;

/** A signature on its own, in the color of the text around it. */
export function SignatureImage({
  value,
  label: givenLabel,
  play = false,
  className,
}: SignatureImageProps): ReactElement {
  const words = useWords("signature", signatureWords);
  const label = givenLabel ?? words.signature;
  const ink = useRef<SVGPathElement>(null);
  const [wide, setWide] = useState(() => (value.kind === "typed" ? value.name.length * 50 : 0));
  const name = value.kind === "typed" ? value.name : null;
  useLayoutEffect(() => {
    if (name === null) return;
    setWide(measureName(name));
    // The italic may still be on its way.
    let gone = false;
    document.fonts.ready.then(() => !gone && setWide(measureName(name)));
    return () => {
      gone = true;
    };
  }, [name]);

  useEffect(() => {
    if (!play || value.kind !== "drawn" || prefersReducedMotion(ink.current)) return;
    const end = value.strokes.at(-1)?.at(-1)?.[2] ?? 0;
    const speed = Math.max(1, end / LONGEST);
    const start = performance.now();
    let turn = requestAnimationFrame(function write(now) {
      const at = (now - start) * speed;
      ink.current?.setAttribute("d", inkPath(value.strokes, at));
      if (at < end) turn = requestAnimationFrame(write);
    });
    return () => {
      cancelAnimationFrame(turn);
      ink.current?.setAttribute("d", inkPath(value.strokes));
    };
  }, [play, value]);

  if (value.kind === "typed")
    return (
      <svg
        role="img"
        aria-label={`${label}: ${value.name}`}
        viewBox={`0 0 ${wide + 16} 130`}
        preserveAspectRatio="xMinYMid meet"
        className={cn(
          "block max-w-full",
          play && "animate-draw-name reduced-motion:animate-none",
          className,
        )}
      >
        <text
          x={8}
          y={96}
          fontSize={100}
          fontStyle="italic"
          fill="currentColor"
          className="font-signature print:fill-black"
        >
          {value.name}
        </text>
      </svg>
    );
  const { x, y, width, height } = inkBounds(value.strokes);
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`${x} ${y} ${width} ${height}`}
      preserveAspectRatio="xMinYMid meet"
      className={cn("block max-w-full", className)}
    >
      <path ref={ink} d={inkPath(value.strokes)} fill="currentColor" className="print:fill-black" />
    </svg>
  );
}
