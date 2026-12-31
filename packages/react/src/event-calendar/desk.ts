import type { KeyboardEvent, PointerEvent } from "react";
import type { Clock } from "../schedule/clock";
import { isAllDay, type ScheduleItem, type Span, spanOf } from "../schedule/items";
import type { Verdict } from "../schedule/judge";
import type { WorkingWeek } from "../working-hours/hours";

/** What is in the hand on a calendar. */
export interface HeldEvent<Item> {
  how: "move" | "start" | "end" | "create" | "keys";
  item: Item | null;
  span: Span;
  /** Fills whole days. */
  allDay: boolean;
  verdict: Verdict<Item>;
}

/** What the views of a calendar share. */
export interface Desk<Item extends ScheduleItem> {
  items: readonly Item[];
  clock: Clock;
  today: string;
  now: number;
  held: HeldEvent<Item> | null;
  open: string | null;
  tabStop: string | undefined;
  helpId: string;
  snap: number;
  hours: WorkingWeek | undefined;
  /** Nobody works that day: closed in the working hours, or the weekend of the place. */
  dayOff: (day: string) => boolean;
  canMove: boolean;
  canCreate: boolean;
  take: (next: Omit<HeldEvent<Item>, "verdict"> | null) => void;
  /** Puts down what is in the hand. */
  drop: () => void;
  onOpen: (id: string) => void;
  onKey: (event: KeyboardEvent, item: Item) => void;
  onFocus: (id: string) => void;
  onBlur: () => void;
}

/** Things of a day or longer go above the hours. */
export const isLong = (item: ScheduleItem, clock: Clock): boolean => {
  if (isAllDay(item)) return true;
  const { from, to } = spanOf(item, clock.timeZone);
  return to - from >= 86_400_000;
};

export type Grab = (event: PointerEvent, how: "move" | "start" | "end") => void;
