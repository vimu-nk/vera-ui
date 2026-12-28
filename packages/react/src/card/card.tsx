import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Children, type CSSProperties, type ReactElement, type ReactNode, useId } from "react";
import { CheckMark, checkboxBoxStyles } from "../checkbox/checkbox";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { NavAnchor } from "../lib/nav-link";

export interface CardProps {
  /** What the item is called. */
  title: ReactNode;
  /** A small line above the title, such as its number or type. */
  eyebrow?: ReactNode;
  /** One or two short sentences. */
  description?: ReactNode;
  /** The address of a picture across the top. */
  image?: string;
  /** Describes the picture. Leave out when it only decorates. */
  imageAlt?: string;
  /** Shown in place of the picture when there is none, or anything of your own, like a chart. */
  media?: ReactNode;
  /**
   * The shape of the picture or `media` across the top, as a CSS ratio: "16/7" for a wide banner,
   * "1/1" for a product. With `layout="row"` the picture is as tall as the card. @default "16/9"
   */
  imageRatio?: string;
  /** An icon plate before the title, when there is no picture. */
  icon?: IconComponent;
  /** A Lozenge or Status Indicator beside the title. */
  status?: ReactNode;
  /** Facts about the item, usually a Key-Value List. */
  children?: ReactNode;
  /** A line along the bottom: people, dates or a price. */
  footer?: ReactNode;
  /** An Icon Button or Overflow Menu in the top corner. */
  actions?: ReactNode;
  /** Makes the whole card a link. */
  href?: string;
  /** Runs when the card is pressed, when there is no address to go to. */
  onPress?: () => void;
  /** Gives the card a checkbox. The whole card checks it unless there is an `href`. */
  onSelectedChange?: (selected: boolean) => void;
  selected?: boolean;
  /** Names the checkbox: "Select Meeting Room 2". By default "Select" and the title. */
  selectLabel?: string;
  /** `row` puts the picture beside the text. @default "column" */
  layout?: "column" | "row";
  /** @default 3 */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

/**
 * One item as a tile. When it goes somewhere the whole card is the link, and buttons inside it
 * still work. Use cards when pictures or mixed content help people choose; use an Item List or
 * a Data Table when they compare facts.
 */
export function Card({
  title,
  eyebrow,
  description,
  image,
  imageAlt = "",
  media,
  imageRatio = "16/9",
  icon,
  status,
  children,
  footer,
  actions,
  href,
  onPress,
  selected = false,
  onSelectedChange,
  selectLabel,
  layout = "column",
  headingLevel = 3,
  className,
}: CardProps): ReactElement {
  const Heading = `h${headingLevel}` as const;
  const titleId = useId();
  const row = layout === "row";
  const picture = image || media;
  const pressable = Boolean(href || onPress || onSelectedChange);
  const cover = cn(
    "text-start outline-none after:absolute after:inset-0 after:rounded-card after:content-['']",
    "focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus",
    "transition-colors duration-fast-02 group-hover/card:text-card-title-hover",
  );
  return (
    <article
      aria-labelledby={titleId}
      data-selected={selected || undefined}
      className={cn(
        "group/card relative flex h-full min-w-0 rounded-card border border-card-border bg-card-background",
        "transition-[border-color,background-color] duration-fast-02 ease-productive-standard",
        row ? "flex-row" : "flex-col",
        pressable && "hover:border-card-border-hover",
        "data-[selected]:border-card-border-selected data-[selected]:bg-card-background-selected",
        className,
      )}
    >
      {picture && (
        <div
          style={row ? undefined : { aspectRatio: imageRatio }}
          className={cn(
            "relative flex shrink-0 items-center justify-center overflow-hidden bg-card-media-background text-card-media-icon",
            row
              ? "w-28 rounded-s-[calc(var(--vera-card-radius)-1px)]"
              : "rounded-t-[calc(var(--vera-card-radius)-1px)]",
          )}
        >
          {image ? (
            <img
              src={image}
              alt={imageAlt}
              loading="lazy"
              className={cn(
                "absolute inset-0 size-full object-cover",
                pressable &&
                  "transition-[scale] duration-slow-01 ease-expressive-enter group-hover/card:scale-[1.03] reduced-motion:transition-none reduced-motion:group-hover/card:scale-100",
              )}
            />
          ) : (
            media
          )}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col p-4 compact:p-3">
        <div className="flex items-start gap-3">
          {icon && !picture && (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-card-media-background text-card-media-icon">
              <Icon icon={icon} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            {eyebrow && (
              <div className="mb-0.5 type-label-01 text-card-eyebrow tabular-nums">{eyebrow}</div>
            )}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Heading
                id={titleId}
                className="min-w-0 type-heading-compact-01 break-words text-card-title"
              >
                {href ? (
                  <NavAnchor href={href} className={cover}>
                    {title}
                  </NavAnchor>
                ) : onPress ? (
                  <button type="button" onClick={onPress} className={cn(cover, "cursor-pointer")}>
                    {title}
                  </button>
                ) : (
                  title
                )}
              </Heading>
              {status}
            </div>
          </div>
          {(actions || onSelectedChange) && (
            <div className="-my-1 flex shrink-0 items-center gap-1">
              {actions && <span className="relative z-1 -me-1 flex">{actions}</span>}
              {onSelectedChange && (
                <span
                  className={cn("flex size-7 items-center justify-center", href && "relative z-1")}
                >
                  <BaseCheckbox.Root
                    checked={selected}
                    onCheckedChange={(next) => onSelectedChange(next)}
                    aria-label={selectLabel}
                    aria-labelledby={selectLabel ? undefined : titleId}
                    className={checkboxBoxStyles({
                      class:
                        !href && !onPress
                          ? "static before:absolute before:inset-0 before:rounded-card focus-visible:outline-0 focus-visible:before:outline-2 focus-visible:before:outline-offset-2 focus-visible:before:outline-focus"
                          : undefined,
                    })}
                  >
                    <CheckMark />
                  </BaseCheckbox.Root>
                </span>
              )}
            </div>
          )}
        </div>
        {description && <p className="mt-1.5 type-body-compact-01 text-card-text">{description}</p>}
        {children && <div className="mt-3">{children}</div>}
        {footer && (
          <div className="mt-auto pt-3">
            <div className="min-w-0 border-t border-card-divider pt-3 type-helper-01 text-card-text">
              {footer}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export interface CardGridProps {
  /** Card elements. */
  children: ReactNode;
  /** Names the list for screen readers: "Meeting Rooms". */
  label: string;
  /** The narrowest a card may get, in pixels. The grid fits as many as it can. @default 260 */
  minWidth?: number;
  className?: string;
}

/** Lays cards out in even columns: as many as fit, one on a phone. */
export function CardGrid({
  children,
  label,
  minWidth = 260,
  className,
}: CardGridProps): ReactElement {
  return (
    <ul
      aria-label={label}
      className={cn(
        "grid gap-4 compact:gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--card-min)),1fr))]",
        className,
      )}
      style={{ "--card-min": `${minWidth}px` } as CSSProperties}
    >
      {Children.toArray(children).map((card, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the card inside keeps its own key
        <li key={index} className="min-w-0">
          {card}
        </li>
      ))}
    </ul>
  );
}
