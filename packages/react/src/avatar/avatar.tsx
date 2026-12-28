import { Buildings } from "@phosphor-icons/react";
import { type CSSProperties, type ReactElement, useCallback, useState } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { initials } from "../lib/initials";
import { useWords } from "../lib/use-words";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { avatarWords } from "./words";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type Presence = "online" | "away" | "busy" | "offline";
export type AvatarAccent =
  "blue" | "teal" | "green" | "lime" | "yellow" | "orange" | "red" | "magenta" | "purple" | "gray";

/** The address of a photo, or a drawing such as `<Portrait />`. */
export type AvatarImage = string | ReactElement;

/** Pixels, from the size.avatar tokens. The cut-outs below are worked out from these. */
export const avatarPixels: Record<AvatarSize, number> = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 40,
  "2xl": 64,
  "3xl": 96,
};
const BOX: Record<AvatarSize, string> = {
  xs: "size-avatar-xs text-[0.5625rem]",
  sm: "size-avatar-sm text-[0.625rem]",
  md: "size-avatar-md text-[0.625rem]",
  lg: "size-avatar-lg text-[0.75rem]",
  xl: "size-avatar-xl text-[0.875rem]",
  "2xl": "size-avatar-2xl text-[1.375rem]",
  "3xl": "size-avatar-3xl text-[2rem]",
};
const CORNER: Record<AvatarSize, string> = {
  xs: "rounded-075",
  sm: "rounded-control",
  md: "rounded-control",
  lg: "rounded-control",
  xl: "rounded-container",
  "2xl": "rounded-overlay",
  "3xl": "rounded-overlay",
};
const DOT: Record<AvatarSize, number> = {
  xs: 6,
  sm: 7,
  md: 8,
  lg: 10,
  xl: 12,
  "2xl": 16,
  "3xl": 20,
};
const GAP = 2;

const ACCENTS: Record<AvatarAccent, string> = {
  blue: "bg-accent-blue-subtle text-accent-blue-text",
  teal: "bg-accent-teal-subtle text-accent-teal-text",
  green: "bg-accent-green-subtle text-accent-green-text",
  lime: "bg-accent-lime-subtle text-accent-lime-text",
  yellow: "bg-accent-yellow-subtle text-accent-yellow-text",
  orange: "bg-accent-orange-subtle text-accent-orange-text",
  red: "bg-accent-red-subtle text-accent-red-text",
  magenta: "bg-accent-magenta-subtle text-accent-magenta-text",
  purple: "bg-accent-purple-subtle text-accent-purple-text",
  gray: "bg-accent-gray-subtle text-accent-gray-text",
};
const AUTO: AvatarAccent[] = ["blue", "teal", "green", "orange", "magenta", "purple"];

/** The same name always gets the same color. */
function accentFor(name: string): AvatarAccent {
  let sum = 0;
  for (const letter of name) sum = (sum * 31 + (letter.codePointAt(0) ?? 0)) >>> 0;
  return AUTO[sum % AUTO.length] as AvatarAccent;
}

/** Each state has its own shape, so it never depends on color: full, crescent, bar, ring. */
function PresenceDot({ presence, size }: { presence: Presence; size: number }) {
  const look = {
    online: "text-avatar-online",
    away: "text-avatar-away",
    busy: "text-avatar-busy",
    offline: "text-avatar-offline",
  }[presence];
  return (
    <svg
      viewBox="0 0 12 12"
      width={size}
      height={size}
      aria-hidden="true"
      className={cn("absolute right-0 bottom-0", look)}
    >
      {presence === "online" && <circle cx="6" cy="6" r="6" fill="currentColor" />}
      {presence === "away" && (
        <path d="M6.6 0A6 6 0 1 0 12 6.6 4.6 4.6 0 0 1 6.6 0Z" fill="currentColor" />
      )}
      {presence === "busy" && (
        <path
          fillRule="evenodd"
          d="M6 0a6 6 0 1 1 0 12A6 6 0 0 1 6 0ZM3.2 4.9v2.2h5.600V4.9Z"
          fill="currentColor"
        />
      )}
      {presence === "offline" && (
        <circle cx="6" cy="6" r="4.9" fill="none" stroke="currentColor" strokeWidth="2.2" />
      )}
    </svg>
  );
}

export interface AvatarProps {
  /** Whose it is: "Nicole Parker", "Lansdowne Traders". Read out, and used for the initials. */
  name: string;
  /**
   * Address of a photo or logo. Until it loads, or if it fails, the initials show. For people
   * without a photo, a `<Portrait />` fits here too.
   */
  image?: AvatarImage;
  /** People are round; companies, teams and things are square. @default "person" */
  kind?: "person" | "thing";
  /** Shows an icon in place of the initials, for a team or a machine account. */
  icon?: IconComponent;
  /** 16, 20, 24, 32, 40, 64 or 96 pixels. The largest is for the top of a profile. @default "lg" */
  size?: AvatarSize;
  /** Whether they can be reached now. Each state has its own shape as well as color. */
  presence?: Presence;
  /** A tint. `auto` picks a steady one from the name, to tell people apart in long lists. */
  accent?: AvatarAccent | "auto";
  /** True when the name is written beside it, so screen readers do not hear it twice. */
  decorative?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * A photo, or initials, for a person, team or company. The presence mark sits in a notch cut
 * out of the picture, so it stays clear on any background.
 */
export function Avatar({
  name,
  image,
  kind = "person",
  icon,
  size = "lg",
  presence,
  accent,
  decorative = false,
  className,
  style,
}: AvatarProps): ReactElement {
  const words = useWords("avatar", avatarWords);
  const photo = typeof image === "string" ? image : undefined;
  const drawn = Boolean(image) && !photo;
  const [state, setState] = useState<{ photo?: string; status: "loaded" | "failed" }>();
  // On a page that came ready-made from a server, the picture is often there before React is, and
  // then its load event has passed.
  const look = useCallback(
    (picture: HTMLImageElement | null) => {
      if (picture?.complete)
        setState({ photo, status: picture.naturalWidth > 0 ? "loaded" : "failed" });
    },
    [photo],
  );
  const known = state?.photo === photo ? state?.status : undefined;
  const px = avatarPixels[size];
  const dot = DOT[size];
  const center = px - dot / 2;
  const tint = accent === "auto" ? accentFor(name) : accent;
  const letters = initials(name);
  const label = presence ? `${name}, ${words[presence]}` : name;
  return (
    <span
      {...(decorative && !presence
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": decorative && presence ? words[presence] : label })}
      data-size={size}
      className={cn("relative inline-flex shrink-0 align-middle", BOX[size], className)}
      style={style}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative flex size-full items-center justify-center overflow-hidden ps-(--avatar-shift) leading-none font-semibold select-none",
          kind === "person" ? "rounded-avatar" : CORNER[size],
          tint
            ? ACCENTS[tint]
            : kind === "person"
              ? "bg-avatar-background text-avatar-text"
              : "bg-avatar-thing-background text-avatar-thing-text",
        )}
        style={
          presence
            ? {
                maskImage: `radial-gradient(circle ${dot / 2 + GAP}px at ${center}px ${center}px, transparent 97%, #000)`,
              }
            : undefined
        }
      >
        {drawn ? (
          <span className="absolute inset-0">{image}</span>
        ) : icon ? (
          <Icon icon={icon} size={Math.round(px * 0.55)} />
        ) : letters ? (
          px < 24 ? (
            letters[0]
          ) : (
            letters
          )
        ) : (
          <Icon icon={Buildings} size={Math.round(px * 0.55)} />
        )}
        {photo && known !== "failed" && (
          <img
            ref={look}
            src={photo}
            alt=""
            draggable={false}
            onLoad={() => setState({ photo, status: "loaded" })}
            onError={() => setState({ photo, status: "failed" })}
            className={cn(
              "absolute inset-0 size-full object-cover transition-opacity duration-moderate-01 reduced-motion:transition-none",
              known !== "loaded" && "opacity-0",
            )}
          />
        )}
      </span>
      {presence && <PresenceDot presence={presence} size={dot} />}
    </span>
  );
}

export interface AvatarGroupPerson {
  /** Needed when two people share a name. */
  id?: string;
  name: string;
  image?: AvatarImage;
  /** Role or team, shown in the list of names. */
  description?: string;
  presence?: Presence;
}

export interface AvatarGroupProps {
  /** Everybody, the most important first. */
  people: readonly AvatarGroupPerson[];
  /** What brings them together, in Title Case: "Assigned To". Names the list. */
  label: string;
  /** How many to draw before +N. @default 4 */
  max?: number;
  /** All of them, when `people` holds only the first few. */
  total?: number;
  /** @default "md" */
  size?: Exclude<AvatarSize, "2xl" | "3xl">;
  /** Tints each one by name. @default false */
  colorful?: boolean;
  className?: string;
}

/**
 * Several people at a glance, overlapping, with +4 for the rest. The whole group is one button
 * that opens the list of names, so nobody has to guess from initials.
 */
export function AvatarGroup({
  people,
  label,
  max = 4,
  total,
  size = "md",
  colorful = false,
  className,
}: AvatarGroupProps): ReactElement {
  const words = useWords("avatar", avatarWords);
  const write = useCount();
  const all = Math.max(total ?? 0, people.length);
  // One hidden person costs as much room as a +1, so draw them.
  const shown = people.slice(0, all - max === 1 && people.length > max ? max + 1 : max);
  const rest = all - shown.length;
  const px = avatarPixels[size];
  const overlap = Math.round(px * 0.2);
  // Each circle has a bite taken out where its neighbor sits, so no ring color is needed.
  const bite = {
    // Letters move over to the middle of what is left.
    "--avatar-shift": `${overlap + 1}px`,
    marginInlineStart: -overlap,
    maskImage: `radial-gradient(circle ${px / 2 + GAP}px at ${overlap - px / 2}px 50%, transparent 97%, #000)`,
  } as CSSProperties;
  const count = words.people(all);
  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "inline-flex w-fit cursor-pointer items-center rounded-full align-middle outline-none",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          "group/avatars",
          className,
        )}
      >
        {shown.map((person, index) => (
          <Avatar
            key={person.id ?? person.name}
            name={person.name}
            image={person.image}
            size={size}
            accent={colorful ? "auto" : undefined}
            decorative
            style={index ? bite : undefined}
          />
        ))}
        {rest > 0 && (
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex min-w-0 items-center ps-(--avatar-shift) justify-center rounded-full bg-avatar-more-background leading-none font-semibold text-avatar-more-text tabular-nums",
              "transition-colors duration-fast-02 group-hover/avatars:bg-avatar-more-background-hover",
              BOX[size],
              rest > 9 && "w-auto pe-2 ps-[calc(var(--avatar-shift)+3px)]",
            )}
            style={bite}
          >
            +{rest}
          </span>
        )}
        <span className="sr-only">
          {label}: {count}
        </span>
      </PopoverTrigger>
      <PopoverContent title={label} description={count} width="sm" align="start">
        <ul className="-mt-1 flex flex-col gap-2.5">
          {people.map((person) => (
            <li key={person.id ?? person.name} className="flex min-w-0 items-center gap-2.5">
              <Avatar
                name={person.name}
                image={person.image}
                size={person.description ? "lg" : "md"}
                presence={person.presence}
                accent={colorful ? "auto" : undefined}
                decorative
              />
              <span className="flex min-w-0 flex-col">
                <span className="truncate type-body-compact-01 text-avatar-name">
                  {person.name}
                </span>
                {person.description && (
                  <span className="truncate type-helper-01 text-avatar-description">
                    {person.description}
                  </span>
                )}
              </span>
            </li>
          ))}
          {all > people.length && (
            <li className="type-helper-01 text-avatar-description">
              {words.more(write(all - people.length))}
            </li>
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
