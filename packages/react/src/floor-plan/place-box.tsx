import { CalendarCheck, Prohibit, Users } from "@phosphor-icons/react";
import type { KeyboardEvent, ReactElement } from "react";
import { Avatar } from "../avatar/avatar";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import type { Span } from "../schedule/items";
import type { FloorPlace, PlaceStatus } from "./places";

/** One place on the drawing. Its fill is a small time bar: the part of the chosen time that is taken. */
export function PlaceBox({
  place,
  status,
  time,
  scale,
  words,
  short,
  selected,
  tabStop,
  landing,
  landingWords,
  onOpen,
  onFocus,
  onKeyDown,
}: {
  place: FloorPlace;
  status: PlaceStatus;
  time: Span;
  scale: number;
  words: string;
  short: string;
  selected: boolean;
  tabStop: boolean;
  /** Something is carried over the drawing, and could land here. */
  landing?: "yes" | "no" | "maybe";
  landingWords?: string;
  onOpen: () => void;
  onFocus: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
}): ReactElement {
  const { state, bookings } = status;
  const width = place.width * scale;
  const height = place.height * scale;
  const length = time.to - time.from;
  const first = bookings[0]?.booking;
  const roomy = width > 84 && height > 44;
  const person = first?.person;
  const mine = state === "mine";
  const turned = place.turn ? { rotate: `${place.turn}deg` } : undefined;
  return (
    <li
      className="absolute"
      style={{ left: place.x * scale, top: place.y * scale, width, height, ...turned }}
    >
      <button
        type="button"
        data-place={place.id}
        aria-haspopup="dialog"
        tabIndex={tabStop ? 0 : -1}
        onClick={onOpen}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        className={cn(
          "group/place relative flex size-full cursor-pointer items-center justify-center overflow-hidden rounded-event border p-0 outline-none transition-[background-color,border-color,box-shadow,opacity] duration-moderate-01",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
          state === "free" && "border-floor-free-border bg-floor-free hover:bg-floor-free-hover",
          (state === "partly" || state === "taken") && "border-floor-taken-border bg-floor-free",
          mine && "border-floor-mine bg-floor-free",
          state === "closed" && "border-floor-closed-border border-dashed bg-transparent",
          selected && "ring-2 ring-floor-ring",
          landing === "yes" && "bg-floor-free-hover ring-2 ring-floor-free-border",
          landing === "no" && "ring-2 ring-schedule-clash",
        )}
        {...hint(`${place.name}\n${landing ? "" : short}`.trim())}
      >
        <span className="sr-only">{words}</span>
        {bookings.map(({ booking, span }) => {
          const from = Math.max(0, (span.from - time.from) / length);
          const to = Math.min(1, (span.to - time.from) / length);
          return (
            <span
              key={booking.id}
              aria-hidden
              className={cn(
                "absolute inset-y-0 animate-enter transition-[left,width] duration-moderate-01 reduced-motion:animate-none reduced-motion:transition-none",
                booking.mine ? "bg-floor-mine" : "bg-floor-taken",
              )}
              style={{ left: `${from * 100}%`, width: `${(to - from) * 100}%` }}
            />
          );
        })}
        <span
          aria-hidden
          // The words stay level on a slanted space.
          style={place.turn ? { rotate: `${-place.turn}deg` } : undefined}
          className={cn(
            "relative flex max-w-full items-center gap-1.5 px-1.5",
            state === "closed"
              ? "text-floor-closed-text"
              : mine && bookings.length === 1 && status.free === null
                ? "text-floor-mine-text"
                : "text-floor-free-text",
          )}
        >
          {landing === "yes" ? (
            <span className="truncate type-label-01 font-medium">{landingWords}</span>
          ) : (
            <>
              {state === "closed" && width > 60 && (
                <Icon icon={Prohibit} size="sm" className="shrink-0" />
              )}
              {mine && width > 60 && <Icon icon={CalendarCheck} size="sm" className="shrink-0" />}
              {roomy && !mine && person && state === "taken" && (
                <Avatar
                  name={person.name}
                  image={person.image}
                  size={height > 60 ? "md" : "sm"}
                  decorative
                />
              )}
              {(width > 26 || !person) && (
                <span className="min-w-0 text-start">
                  <span className={cn("block truncate type-label-01", width > 40 && "font-medium")}>
                    {place.name}
                  </span>
                  {roomy && state !== "free" && (
                    <span className="block truncate type-label-01 opacity-80">
                      {state === "closed" ? place.closed : (first?.title ?? "")}
                    </span>
                  )}
                  {roomy && state === "free" && place.seats !== undefined && (
                    <span className="flex items-center gap-1 type-label-01 text-floor-text tabular-nums">
                      <Icon icon={Users} size="sm" />
                      {place.seats}
                    </span>
                  )}
                </span>
              )}
            </>
          )}
        </span>
      </button>
    </li>
  );
}
