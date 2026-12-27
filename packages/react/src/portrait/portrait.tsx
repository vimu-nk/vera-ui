import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { Drawing } from "./drawing";
import { type PortraitGender, type PortraitLook, wholeLook } from "./looks";

export interface PortraitProps {
  /** What they chose, as you stored it. Without it, a blue figure stands for them. */
  look?: PortraitLook;
  /** Their name. The same name always gets the same figure, until they choose a look. */
  name?: string;
  /**
   * Where the figure starts, when the person told you. Never guess it from a name.
   * @default "neutral"
   */
  gender?: PortraitGender;
  /** Read out by screen readers. Leave it out inside an Avatar, which says the name already. */
  label?: string;
  className?: string;
}

/**
 * A drawn person, for people who have no photo or don't want one. Give it to an Avatar as
 * its `image`. On its own it fills the space that it gets.
 */
export function Portrait({ look, name, gender, label, className }: PortraitProps): ReactElement {
  return (
    <span
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cn("@container block size-full overflow-hidden", className)}
    >
      {/* The size is a style, because buttons and menus give every icon inside them a size. */}
      <svg viewBox="0 0 64 64" aria-hidden="true" style={{ width: "100%", height: "100%" }}>
        <Drawing look={wholeLook(look, name, gender)} />
      </svg>
    </span>
  );
}
