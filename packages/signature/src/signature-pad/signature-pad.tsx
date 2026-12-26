import { ArrowUUpLeft, Eraser, PencilLine, TextT } from "@phosphor-icons/react";
import { announce, IconButton, SegmentedControl, TextInput } from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import {
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { type InkPoint, inkPath, type Stroke, strokePath } from "../lib/ink";
import type { DrawnSignature, SignatureValue } from "../lib/signature";
import { SignatureImage } from "../lib/signature-image";
import { signatureWords } from "../words";

export type SignatureWay = "draw" | "type";

export interface SignaturePadProps {
  value?: SignatureValue | null;
  defaultValue?: SignatureValue | null;
  /** Runs after each stroke, and with each letter of a typed name. `null` when it is empty. */
  onValueChange?: (value: SignatureValue | null) => void;
  /** Leave one out only when your rules ask for it: typing is the way for people who cannot draw. */
  ways?: readonly SignatureWay[];
  /** The name from a field beside the pad. Typing then uses it, instead of asking again. */
  signer?: string;
  /** Names the pad for screen readers. @default "Signature" */
  label?: string;
  /** Marks it as wrong. Say why in the words of the Field around it. */
  invalid?: boolean;
  disabled?: boolean;
  /** Height of the paper: "h-60". */
  padClassName?: string;
  className?: string;
}

const NOTHING: DrawnSignature = { kind: "drawn", strokes: [], width: 0, height: 0 };

/**
 * Paper to sign on, with a finger, a pen or a mouse. The line gets thinner when the hand is quick,
 * and firmer when a pen presses. People who cannot or do not want to draw type their name.
 */
export function SignaturePad({
  value,
  defaultValue = null,
  onValueChange,
  ways = ["draw", "type"],
  signer,
  label: givenLabel,
  invalid = false,
  disabled = false,
  padClassName = "h-44",
  className,
}: SignaturePadProps): ReactElement {
  const words = useWords("signature", signatureWords);
  const label = givenLabel ?? words.signature;
  const [own, setOwn] = useState(defaultValue);
  const shown = value === undefined ? own : value;
  const [way, setWay] = useState<SignatureWay>(
    shown ? (shown.kind === "typed" ? "type" : "draw") : (ways[0] ?? "draw"),
  );
  // Switching to the other way and back keeps both.
  const [drawn, setDrawn] = useState<DrawnSignature>(shown?.kind === "drawn" ? shown : NOTHING);
  const [name, setName] = useState(shown?.kind === "typed" ? shown.name : "");
  const typed = signer ?? name;

  // Emptied or filled in from outside.
  const [seen, setSeen] = useState(shown);
  if (shown !== seen) {
    setSeen(shown);
    if (shown?.kind === "drawn") setDrawn(shown);
    if (shown?.kind === "typed") setName(shown.name);
    if (!shown && way === "draw") setDrawn(NOTHING);
  }

  const write = (next: SignatureValue | null) => {
    const filled =
      next && (next.kind === "typed" ? next.name.trim().length > 0 : next.strokes.length > 0)
        ? next
        : null;
    setSeen(filled);
    if (value === undefined) setOwn(filled);
    onValueChange?.(filled);
  };
  const draw = (next: DrawnSignature) => {
    setDrawn(next);
    write(next);
  };
  const choose = (next: SignatureWay) => {
    setWay(next);
    write(next === "draw" ? drawn : { kind: "typed", name: typed });
  };

  const follow = useEffectEvent((next: string) => {
    if (way === "type") write({ kind: "typed", name: next });
  });
  const known = useRef(signer);
  useEffect(() => {
    if (signer === undefined || signer === known.current) return;
    known.current = signer;
    follow(signer);
  }, [signer]);

  const has = drawn.strokes.length > 0;
  return (
    <fieldset
      aria-label={label}
      disabled={disabled}
      className={cn("m-0 flex w-full min-w-0 flex-col gap-2 border-0 p-0", className)}
    >
      {(ways.length > 1 || way === "draw") && (
        <div className="flex min-h-8 items-center justify-between gap-2">
          {ways.length > 1 ? (
            <SegmentedControl
              aria-label={words.howToSign}
              size="sm"
              value={way}
              onValueChange={(next) => choose(next as SignatureWay)}
              disabled={disabled}
              options={[
                { value: "draw", label: words.draw, icon: PencilLine },
                { value: "type", label: words.type, icon: TextT },
              ]}
            />
          ) : (
            <span />
          )}
          {way === "draw" && (
            <span className="flex">
              <IconButton
                size="sm"
                icon={ArrowUUpLeft}
                label={words.undoStroke}
                disabled={!has || disabled}
                onClick={() => {
                  draw({ ...drawn, strokes: drawn.strokes.slice(0, -1) });
                  announce(words.strokeUndone);
                }}
              />
              <IconButton
                size="sm"
                icon={Eraser}
                label={words.clear}
                disabled={!has || disabled}
                onClick={() => {
                  draw(NOTHING);
                  announce(words.cleared);
                }}
              />
            </span>
          )}
        </div>
      )}
      {way === "type" && signer === undefined && (
        <TextInput
          aria-label={words.fullName}
          placeholder={words.nameHint}
          autoComplete="name"
          value={name}
          disabled={disabled}
          onChange={(event) => {
            const next = event.currentTarget.value;
            setName(next);
            write({ kind: "typed", name: next });
          }}
        />
      )}
      {way === "draw" ? (
        <Paper invalid={invalid} className={padClassName}>
          <Ink label={label} value={drawn} disabled={disabled} onChange={draw} />
        </Paper>
      ) : (
        <Paper invalid={invalid} className={padClassName}>
          {typed.trim() ? (
            <SignatureImage
              value={{ kind: "typed", name: typed }}
              label={label}
              className="absolute inset-x-6 bottom-[calc(27%_-_1.05rem)] h-[4.5rem] w-[calc(100%-3rem)] text-text-primary"
            />
          ) : (
            <Hint>{signer === undefined ? words.nameAppears : words.typeAbove}</Hint>
          )}
        </Paper>
      )}
    </fieldset>
  );
}

/** The sheet with its line. The same one shows a signature in a field and on a record. */
export function Paper({
  invalid = false,
  className,
  children,
}: {
  invalid?: boolean;
  className?: string;
  children: ReactNode;
}): ReactElement {
  return (
    <div
      data-invalid={invalid ? "" : undefined}
      className={cn(
        "relative w-full overflow-hidden rounded-container border border-input-border bg-input-background",
        "transition-colors duration-fast-02 data-[invalid]:border-input-border-invalid",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 bottom-[27%] border-b border-border-strong-01"
      />
      {children}
    </div>
  );
}

export function Hint({ children }: { children: ReactNode }): ReactElement {
  return (
    <span className="pointer-events-none absolute inset-x-6 bottom-[calc(27%_-_1.75rem)] type-helper-01 text-text-secondary">
      {children}
    </span>
  );
}

/** Catches the pen. The stroke in the making is drawn straight to the page, to keep up with it. */
function Ink({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: DrawnSignature;
  disabled: boolean;
  onChange: (value: DrawnSignature) => void;
}): ReactElement {
  const words = useWords("signature", signatureWords);
  const box = useRef<SVGSVGElement>(null);
  const live = useRef<SVGPathElement>(null);
  const hand = useRef<{ id: number; points: InkPoint[]; start: number } | null>(null);
  // Once a pen touched the paper, the palm beside it no longer writes.
  const pen = useRef(false);
  const [writing, setWriting] = useState(false);
  const has = value.strokes.length > 0;

  const at = (event: { clientX: number; clientY: number }): [number, number] => {
    const matrix = box.current?.getScreenCTM();
    if (!matrix) return [0, 0];
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
  };
  const add = (event: globalThis.PointerEvent) => {
    const now = hand.current;
    if (!now) return;
    const [x, y] = at(event);
    const ms = Math.max(0, Math.round(event.timeStamp - now.start));
    now.points.push(
      event.pointerType === "pen" && event.pressure > 0
        ? [x, y, ms, Math.round(event.pressure * 100) / 100]
        : [x, y, ms],
    );
  };
  const begin = (event: PointerEvent<SVGSVGElement>) => {
    if (disabled || hand.current || event.button !== 0) return;
    if (event.pointerType === "pen") pen.current = true;
    else if (pen.current && event.pointerType === "touch") return;
    // Otherwise a drag selects the words around the pad.
    event.preventDefault();
    // A synthetic pointer cannot be captured, and does not need it.
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {}
    const before = value.strokes.at(-1)?.at(-1)?.[2] ?? -160;
    // The time between strokes counts up to a moment, so writing it again does not wait.
    hand.current = { id: event.pointerId, points: [], start: event.timeStamp - before - 160 };
    setWriting(true);
    add(event.nativeEvent);
    live.current?.setAttribute("d", strokePath(hand.current.points));
  };
  const move = (event: PointerEvent<SVGSVGElement>) => {
    if (hand.current?.id !== event.pointerId) return;
    const all = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const each of all.length > 0 ? all : [event.nativeEvent]) add(each);
    live.current?.setAttribute("d", strokePath(hand.current.points));
  };
  const end = (event: PointerEvent<SVGSVGElement>) => {
    const now = hand.current;
    if (now?.id !== event.pointerId) return;
    hand.current = null;
    setWriting(false);
    live.current?.setAttribute("d", "");
    if (event.type === "pointercancel") return;
    const stroke: Stroke = now.points;
    const size = box.current?.getBoundingClientRect();
    onChange({
      kind: "drawn",
      strokes: [...value.strokes, stroke],
      // The first stroke sets the measure of the paper. It scales when the page gets narrower.
      width: value.width || Math.round(size?.width ?? 0),
      height: value.height || Math.round(size?.height ?? 0),
    });
  };
  return (
    <>
      {!has && !writing && <Hint>{words.signOnLine}</Hint>}
      <svg
        ref={box}
        role="img"
        aria-label={has ? words.signedPad(label) : words.emptyPad(label)}
        viewBox={value.width ? `0 0 ${value.width} ${value.height}` : undefined}
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className={cn(
          "absolute inset-0 size-full touch-none text-text-primary select-none",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-crosshair",
        )}
      >
        <path d={inkPath(value.strokes)} fill="currentColor" />
        <path ref={live} fill="currentColor" />
      </svg>
    </>
  );
}
