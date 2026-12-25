import type { ComponentType, ReactElement, SVGProps } from "react";

/** The six Phosphor weights. Other icon sets map what they support. */
export type IconWeight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";

/** Named sizes in pixels. Pass a number for anything else. */
export const iconSizes = { xs: 12, sm: 16, md: 20, lg: 24, xl: 32 } as const;
export type IconSize = keyof typeof iconSizes;

/** Any icon component that takes a size and an optional weight, such as a Phosphor icon. */
export type IconComponent = ComponentType<
  { size?: number | string; weight?: IconWeight } & SVGProps<SVGSVGElement>
>;

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  /** The icon to draw, for example `MagnifyingGlass` from `@phosphor-icons/react`. */
  icon: IconComponent;
  /** Named size or a pixel value. @default "md" */
  size?: IconSize | number;
  /** Stroke weight or style. @default "regular" */
  weight?: IconWeight;
  /**
   * Text for screen readers. Leave it out for decorative icons that sit next to
   * visible text: they are then hidden from assistive technology.
   */
  label?: string;
}

/**
 * Draws one icon at a consistent size and weight. Vera UI uses Phosphor by
 * default, but any icon component with a `size` prop works.
 */
export function Icon({
  icon: Component,
  size = "md",
  weight = "regular",
  label,
  ...rest
}: IconProps): ReactElement {
  const pixels = typeof size === "number" ? size : iconSizes[size];
  return (
    <Component
      size={pixels}
      weight={weight}
      focusable="false"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      {...rest}
    />
  );
}
