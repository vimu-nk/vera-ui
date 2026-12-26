import type { FormatSettings } from "@vera-ui/react";
import { cn } from "@vera-ui/react/kit";
import { type CSSProperties, Fragment, type ReactElement, type Ref } from "react";
import { type Drawn, drawBars } from "./bars";
import { type CodeKind, checkCode } from "./kinds";
import { INK, PAPER } from "./picture";
import { drawQr } from "./qr";

/** A code of any kind as a drawing, or the words that say why there is none. */
export function drawCode(
  kind: CodeKind,
  value: string,
  height = 40,
  settings?: FormatSettings,
): Drawn | string {
  const problem = checkCode(kind, value, settings);
  if (problem) return problem;
  return kind === "qr" ? drawQr(value, {}, settings) : drawBars(kind, value, height, settings);
}

/** The bare drawing with its white edge. Everything that shows a code uses this one. */
export function CodeDrawing({
  drawn,
  label,
  logo,
  hole = 0,
  edge = true,
  className,
  style,
  ref,
}: {
  drawn: Drawn;
  /** What screen readers say. Without it, the drawing is hidden from them. */
  label?: string;
  logo?: string;
  hole?: number;
  /** The empty edge around it. Leave it out only on paper that is already white. */
  edge?: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<SVGSVGElement>;
}): ReactElement {
  const { width, height, path, frame, letters, quiet } = drawn;
  const square = quiet <= 4;
  const side = edge ? quiet : 0;
  // Bars need room beside them only. Squares need it all around.
  const over = edge ? (square ? quiet : 4) : 0;
  const box = [width + side * 2, height + over * 2] as const;
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: named by aria-label, or hidden
    <svg
      ref={ref}
      viewBox={`${-side} ${-over} ${box[0]} ${box[1]}`}
      shapeRendering="crispEdges"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cn("block", className)}
      style={style}
    >
      <rect x={-side} y={-over} width={box[0]} height={box[1]} fill={PAPER} />
      <path d={path} fill={INK} />
      {frame && <path d={frame} fill={INK} />}
      {letters.map((letter) => (
        <text
          key={letter.x}
          x={letter.x}
          y={letter.y}
          fill={INK}
          fontSize={11}
          fontFamily='"IBM Plex Mono", ui-monospace, monospace'
          fontWeight={500}
        >
          {letter.text}
        </text>
      ))}
      {logo && hole > 0 && (
        <image
          href={logo}
          x={(width - hole) / 2 + 0.75}
          y={(height - hole) / 2 + 0.75}
          width={hole - 1.5}
          height={hole - 1.5}
          preserveAspectRatio="xMidYMid meet"
        />
      )}
    </svg>
  );
}

/** The value in letters, for when the code is torn. Long GS1 values break before a bracket. */
export function CodeWords({ value }: { value: string }): ReactElement {
  const parts = value.split(/(?=\()/);
  return (
    <>
      {parts.map((part, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: pieces of one text never move
        <Fragment key={index}>
          {index > 0 && <wbr />}
          {part}
        </Fragment>
      ))}
    </>
  );
}
