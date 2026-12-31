import { MapPin, Octagon, Triangle } from "@phosphor-icons/react";
import { Icon } from "@vera-ui/react";
import { cn, hint, useWords } from "@vera-ui/react/kit";
import { type KeyboardEvent, memo, type ReactElement, type ReactNode, useRef } from "react";
import type { MapPlace, MapTone } from "./types";
import { useGlide, type Ways } from "./use-glide";
import { mapWords } from "./words";

/** Words on a map lie on a plate, so nothing under them makes them hard to read. */
export const PLATE =
  "rounded-[3px] border border-map-control-border bg-map-tip px-1.5 type-label-01 whitespace-nowrap text-map-tip-title";

export const FILL: Record<MapTone, string> = {
  default: "bg-map-marker text-map-marker-text",
  success: "bg-map-marker-success text-map-marker-strong-text",
  warning: "bg-map-marker-neutral text-map-marker-strong-text",
  danger: "bg-map-marker-neutral text-map-marker-strong-text",
  neutral: "bg-map-marker-neutral text-map-marker-strong-text",
};
const POLE: Record<MapTone, string> = {
  default: "bg-map-marker",
  success: "bg-map-marker-success",
  warning: "bg-map-marker-neutral",
  danger: "bg-map-marker-neutral",
  neutral: "bg-map-marker-neutral",
};

/** Things that move are round, places stand on a pole. */
export const isMoving = (place: MapPlace): boolean =>
  Boolean(place.moving) || place.heading !== undefined || place.shape === "vessel";

interface MarkerProps {
  place: MapPlace;
  x: number;
  y: number;
  /** The world in pixels, and where everything on this map comes from. */
  world: number;
  ways: Ways;
  /** "18 min", for a position that is old. */
  old?: string;
  named: boolean;
  /** The name goes on the left, where the right edge of the map would cut it. */
  left?: boolean;
  selected: boolean;
  lit: boolean;
  tabStop: boolean;
  spoken: string;
  onOpen: (id: string) => void;
  onOver?: (id: string | null) => void;
  onFocus: (key: string) => void;
  onKeyDown: (event: KeyboardEvent, key: string) => void;
}

/** A place is a small flag on a pole, something that moves is a disc that points where it goes. */
export const Marker = memo(function Marker({
  place,
  x,
  y,
  world,
  ways,
  old,
  named,
  left,
  selected,
  lit,
  tabStop,
  spoken,
  onOpen,
  onOver,
  onFocus,
  onKeyDown,
}: MarkerProps): ReactElement {
  const words = useWords("map", mapWords);
  const tone = place.tone ?? "default";
  const moves = isMoving(place);
  const box = useRef<HTMLLIElement>(null);
  useGlide(box, ways, place.id, place.at, world);
  // From 350 to 10 degrees is a small turn to the right, not a long one to the left.
  const turn = useRef(place.heading ?? 0);
  turn.current += (((((place.heading ?? 0) - turn.current) % 360) + 540) % 360) - 180;
  const fill = old ? "bg-map-land text-map-marker-old" : FILL[tone];
  const Badge = tone === "danger" ? Octagon : tone === "warning" ? Triangle : null;
  const badge = Badge && !old && (
    <span
      className={cn(
        "absolute flex",
        // A hull is slimmer than a disc.
        place.shape === "vessel" ? "-top-1 -right-1" : "-top-2 -right-2",
      )}
    >
      <Icon
        icon={Badge}
        size="sm"
        weight="fill"
        className={cn(
          "size-3.5 [&_path]:stroke-[14] [&_path]:stroke-map-marker-edge [paint-order:stroke]",
          tone === "danger" ? "text-map-marker-danger" : "text-map-marker-warning",
        )}
      />
    </span>
  );
  return (
    <li
      ref={box}
      className={cn(
        "absolute top-0 left-0",
        selected ? "z-30" : lit ? "z-20" : tone === "danger" ? "z-[6]" : "z-[5]",
      )}
      style={{ translate: `${x}px ${y}px` }}
    >
      <button
        type="button"
        data-marker={place.id}
        data-map-still=""
        aria-pressed={selected}
        tabIndex={tabStop ? 0 : -1}
        onClick={() => onOpen(place.id)}
        onFocus={() => onFocus(place.id)}
        onKeyDown={(event) => onKeyDown(event, place.id)}
        onPointerEnter={() => onOver?.(place.id)}
        onPointerLeave={() => onOver?.(null)}
        className={cn(
          "group/marker absolute flex cursor-pointer items-center bg-transparent p-0 outline-none",
          moves ? "-translate-y-1/2 -left-3.5" : "-left-3.5 bottom-0 h-9 items-start",
        )}
        {...(named || selected
          ? {}
          : hint(
              [place.title, place.status, old && words.positionIsOld(old)]
                .filter(Boolean)
                .join("\n"),
            ))}
      >
        <span className="sr-only">{spoken}</span>
        {place.shape === "vessel" ? (
          <VesselShape
            heading={turn.current}
            className={old ? "text-map-marker-old" : POLE[tone].replace("bg-", "text-")}
            old={Boolean(old)}
            lit={selected || lit}
          >
            {badge}
          </VesselShape>
        ) : (
          <span
            aria-hidden
            className={cn(
              "relative flex size-7 shrink-0 animate-pop items-center justify-center border-2 border-map-marker-edge shadow-raised transition-[background-color,scale] duration-fast-02 group-hover/marker:scale-110 group-focus-visible/marker:outline-2 group-focus-visible/marker:outline-offset-1 group-focus-visible/marker:outline-map-ring reduced-motion:animate-none",
              moves ? "rounded-full" : "rounded-[6px]",
              fill,
              old && "border-map-marker-old border-dashed",
              (selected || lit) && "scale-110 ring-2 ring-map-ring",
            )}
          >
            {place.heading !== undefined && (
              <span
                className="absolute inset-0 transition-[rotate] duration-moderate-01"
                style={{ rotate: `${turn.current}deg` }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 12 7"
                  className={cn(
                    "absolute -top-[8.5px] left-1/2 h-[7px] w-3 -translate-x-1/2",
                    old ? "text-map-marker-old" : POLE[tone].replace("bg-", "text-"),
                  )}
                >
                  <path
                    d="M6 0 11.5 7H.5z"
                    fill="currentColor"
                    stroke="var(--vera-map-marker-edge)"
                    strokeWidth="1"
                  />
                </svg>
              </span>
            )}
            <Icon icon={place.icon ?? MapPin} size="sm" weight="fill" />
            {badge}
          </span>
        )}
        {!moves && (
          <span
            aria-hidden
            className={cn(
              "absolute top-7 left-1/2 h-2 w-1 -translate-x-1/2 border-map-marker-edge border-x",
              old ? "bg-map-marker-old" : POLE[tone],
            )}
            style={{ left: 14 }}
          />
        )}
        {(named || (old && (selected || place.unnamed))) && (
          // As high as the marker, so the plate stands beside its middle.
          <span
            aria-hidden
            data-map-over=""
            className={cn("flex h-7 items-center", left ? "absolute end-full me-1" : "ms-1")}
          >
            <span className={cn(PLATE, "flex flex-col text-start")}>
              {named && <span className="font-medium">{place.title}</span>}
              {old && <span className="text-map-tip-text">{words.old(old)}</span>}
            </span>
          </span>
        )}
      </button>
    </li>
  );
});

/** Places too close to tell apart: how many there are, and how many of them need attention. */
export const GroupMarker = memo(function GroupMarker({
  id,
  count,
  wrong,
  tone,
  lit,
  x,
  y,
  tabStop,
  spoken,
  onOpen,
  onFocus,
  onKeyDown,
}: {
  id: string;
  count: number;
  /** How many of them need attention, and how serious the worst one is. */
  wrong: number;
  tone?: "warning" | "danger";
  lit: boolean;
  x: number;
  y: number;
  tabStop: boolean;
  spoken: string;
  onOpen: (id: string) => void;
  onFocus: (key: string) => void;
  onKeyDown: (event: KeyboardEvent, key: string) => void;
}): ReactElement {
  const words = useWords("map", mapWords);
  const Badge = tone === "danger" ? Octagon : Triangle;
  return (
    <li className="absolute top-0 left-0 z-[7]" style={{ translate: `${x}px ${y}px` }}>
      <button
        type="button"
        data-marker={id}
        data-map-still=""
        tabIndex={tabStop ? 0 : -1}
        onClick={() => onOpen(id)}
        onFocus={() => onFocus(id)}
        onKeyDown={(event) => onKeyDown(event, id)}
        className="group/marker absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer bg-transparent p-0 outline-none"
        {...hint(words.groupHint(count))}
      >
        <span className="sr-only">{spoken}</span>
        {/* All of them first, then those that need attention. */}
        <span
          aria-hidden
          className={cn(
            "flex h-7 min-w-8 animate-pop items-stretch overflow-hidden rounded-[6px] border-2 border-map-marker-edge type-label-01 font-semibold tabular-nums shadow-raised transition-[scale] duration-fast-02 group-hover/marker:scale-110 group-focus-visible/marker:outline-2 group-focus-visible/marker:outline-offset-1 group-focus-visible/marker:outline-map-ring reduced-motion:animate-none",
            lit && "scale-110 outline-2 outline-offset-1 outline-map-ring",
          )}
        >
          <span className="flex grow items-center justify-center bg-map-group px-2 text-map-group-text">
            {count}
          </span>
          {tone && (
            <span
              className={cn(
                "flex items-center gap-0.5 px-1.5",
                tone === "danger"
                  ? "bg-map-marker-danger text-map-marker-strong-text"
                  : "bg-support-warning-label-bg text-support-warning-label-text",
              )}
            >
              <Icon icon={Badge} size="sm" weight="fill" className="size-3" />
              {wrong}
            </span>
          )}
        </span>
      </button>
    </li>
  );
});

/** A vessel from above. Only she turns, so what is beside her stays upright. */
function VesselShape({
  heading,
  className,
  old,
  lit,
  children,
}: {
  heading: number;
  className: string;
  old: boolean;
  lit: boolean;
  children: ReactNode;
}): ReactElement {
  const hull = "M7 1C10 4 12 7.5 12 11V27Q12 29 10 29H4Q2 29 2 27V11C2 7.5 4 4 7 1Z";
  return (
    <span
      aria-hidden
      className="relative flex size-7 shrink-0 animate-pop items-center justify-center rounded-full transition-[scale] duration-fast-02 group-hover/marker:scale-115 group-focus-visible/marker:outline-2 group-focus-visible/marker:outline-map-ring reduced-motion:animate-none"
    >
      <span
        className={cn(
          "transition-[rotate,scale] duration-moderate-01",
          lit && "scale-125",
          className,
        )}
        style={{ rotate: `${heading}deg` }}
      >
        <svg
          aria-hidden="true"
          viewBox="-2 -2 18 34"
          className="block h-[34px] w-[18px] overflow-visible"
        >
          {lit && <path d={hull} fill="none" strokeWidth={6} className="stroke-map-ring" />}
          <path
            d={hull}
            fill={old ? "var(--vera-map-land)" : "currentColor"}
            stroke={old ? "currentColor" : "var(--vera-map-marker-edge)"}
            strokeWidth={old ? 1.5 : 1.75}
            strokeDasharray={old ? "3 2" : undefined}
          />
          <path
            d="M4.5 12H9.5M4.5 15.5H9.5M4.5 19H9.5M4.5 22.5H9.5"
            stroke={old ? "currentColor" : "var(--vera-map-marker-edge)"}
            strokeWidth={1.25}
            opacity={0.8}
          />
        </svg>
      </span>
      {children}
    </span>
  );
}
