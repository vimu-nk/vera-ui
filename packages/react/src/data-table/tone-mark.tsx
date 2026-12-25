import { ArrowDown, ArrowRight, ArrowUp } from "@phosphor-icons/react";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { type CellHighlight, type Highlight, ruleIcon, ruleVars } from "./highlights";
import type { RuleColor } from "./types";

/** The small icon beside a colored value, so the reason never depends on color alone. */
export function ToneMark({
  highlight: { label, tone, icon },
  className,
}: {
  highlight: Highlight;
  className?: string;
}): ReactElement {
  return (
    <span
      {...hint(label)}
      style={ruleVars(tone)}
      className={cn("inline-flex shrink-0 text-(--rule-mark)", className)}
    >
      <Icon icon={icon ?? ruleIcon(tone)} size={14} weight="fill" />
      {label && <span className="sr-only"> ({label})</span>}
    </span>
  );
}

const ARROWS = { up: ArrowUp, level: ArrowRight, down: ArrowDown };

export function ArrowMark({ way, tone }: NonNullable<CellHighlight["arrow"]>): ReactElement {
  return (
    <span style={ruleVars(tone)} className="inline-flex shrink-0 text-(--rule-mark)">
      <Icon icon={ARROWS[way]} size={14} weight="bold" />
      <span className="sr-only"> ({way})</span>
    </span>
  );
}

/** Shading as a layer over the cell, so a pinned cell still hides what scrolls under it. */
export const shadeOf = (tone: RuleColor, strength: number): string => {
  const color = `color-mix(in oklab, var(--vera-rule-${tone}-shade) ${Math.round(strength * 100)}%, transparent)`;
  return `linear-gradient(${color}, ${color})`;
};

/** What a rule puts behind a value. */
export function paintOf(cell: CellHighlight | undefined): {
  className?: string;
  style?: CSSProperties;
} {
  if (!cell) return {};
  const { mark, shade } = cell;
  if (mark && mark.look !== "text") return { className: "bg-(--rule)", style: ruleVars(mark.tone) };
  if (shade)
    return {
      // Quiet words, such as the currency, need the full text color on a strong shade.
      className: "[&_span]:text-table-text",
      style: { backgroundImage: shadeOf(shade.tone, shade.strength) },
    };
  return {};
}

/** What a rule puts around a value: its icon, an arrow, a bar under it. */
export function MarkedValue({
  cell: { mark, arrow, bar },
  align,
  children,
}: {
  cell: CellHighlight;
  align: "start" | "center" | "end";
  children: ReactNode;
}): ReactElement {
  const text = mark?.look === "text";
  return (
    <>
      <span
        style={text ? ruleVars(mark.tone) : undefined}
        className={cn(
          "flex min-w-0 items-center gap-1.5",
          align === "end" && "justify-end",
          align === "center" && "justify-center",
          text && "font-semibold text-(--rule-text)",
        )}
      >
        {mark && <ToneMark highlight={mark} />}
        {arrow && <ArrowMark {...arrow} />}
        {children}
      </span>
      {bar && (
        <span aria-hidden="true" className="absolute inset-x-3 bottom-1 h-[3px]">
          <span
            style={{
              ...ruleVars(bar.tone),
              insetInlineStart: `${bar.from * 100}%`,
              width: `${bar.size * 100}%`,
            }}
            className="absolute inset-y-0 min-w-px rounded-full bg-(--rule-mark)"
          />
        </span>
      )}
    </>
  );
}
