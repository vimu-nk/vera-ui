import type { ReactNode } from "react";
import type { AvatarImage } from "../avatar/avatar";
import { type DateValue, readDate } from "../lib/time";
import type { Span } from "../schedule/items";
import type { TagColor } from "../tag/tag";

/** A desk, a room, a vehicle bay or a parking space, in the units of the drawing. */
export interface FloorPlace {
  id: string;
  /** "Bay 3", "Meeting Room Baltimore", "D-14". */
  name: string;
  /** How far from the left of the drawing. */
  x: number;
  /** How far from the top of the drawing. */
  y: number;
  /** How wide it is, in the unit of the drawing. */
  width: number;
  /** How deep it is, in the unit of the drawing. */
  height: number;
  /** Turned by that many degrees around its middle, for slanted parking. */
  turn?: number;
  /** What kind it is, in Title Case: "Desk". Used in the list and read out. */
  kind?: string;
  /** How many people fit. */
  seats?: number;
  /** A few words for the details: "Two screens, near the window". */
  note?: ReactNode;
  /** Why it can't be used: "Lift under repair". */
  closed?: string;
}

export interface Floor {
  id: string;
  /** In Title Case: "Second Floor". */
  name: string;
  /** The size of the drawing, in any unit. */
  width: number;
  height: number;
  /** Lines of points for the walls: [[0, 0], [400, 0]]. A gap between two lines is a door. */
  walls?: readonly (readonly (readonly [number, number])[])[];
  /** Words on the drawing, such as "Entrance". */
  labels?: readonly { text: string; x: number; y: number }[];
  /** What people can book on this floor. */
  places: readonly FloorPlace[];
}

/** One use of a place for some time. */
export interface FloorBooking {
  id: string;
  /** The `id` of the place. */
  place: string;
  /** When it begins. */
  start: DateValue;
  /** When the place is free again. */
  end: DateValue;
  /** Who or what is there: "Nicole Parker", "Brake Check". */
  title: string;
  /** A second line: "TAH-4573". */
  note?: string;
  /** Who it is for, with a picture in the details. */
  person?: { name: string; image?: AvatarImage };
  /** Booked by the person who looks at it. */
  mine?: boolean;
  color?: TagColor;
}

export type PlaceState = "free" | "partly" | "taken" | "mine" | "closed";

export interface PlaceStatus {
  state: PlaceState;
  /** What is there during the chosen time, first ones first. */
  bookings: readonly { booking: FloorBooking; span: Span }[];
  /** For a place that is only partly free: the longest free time inside the chosen one. */
  free: Span | null;
  /** When the next one comes, for a free place. */
  next: number | null;
}

export const bookingSpan = (booking: FloorBooking): Span => ({
  from: readDate(booking.start).getTime(),
  to: readDate(booking.end).getTime(),
});

/** What a place is during some time. */
export function statusOf(
  place: FloorPlace,
  bookings: readonly FloorBooking[],
  time: Span,
): PlaceStatus {
  const mine = bookings
    .filter((booking) => booking.place === place.id)
    .map((booking) => ({ booking, span: bookingSpan(booking) }))
    .sort((a, b) => a.span.from - b.span.from);
  const inside = mine.filter(({ span }) => span.from < time.to && span.to > time.from);
  const next = mine.find(({ span }) => span.from >= time.to)?.span.from ?? null;
  if (place.closed) return { state: "closed", bookings: inside, free: null, next };
  if (inside.length === 0) return { state: "free", bookings: [], free: time, next };
  let free: Span | null = null;
  let at = time.from;
  for (const { span } of [...inside, { span: { from: time.to, to: time.to } }]) {
    if (span.from > at && (!free || span.from - at > free.to - free.from))
      free = { from: at, to: span.from };
    at = Math.max(at, span.to);
  }
  const state = inside.some(({ booking }) => booking.mine) ? "mine" : free ? "partly" : "taken";
  return { state, bookings: inside, free, next };
}
