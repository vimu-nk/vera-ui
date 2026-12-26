import { type ReactElement, type ReactNode, useState } from "react";
import { Button } from "../button/button";
import { useWords } from "../lib/use-words";
import { Popover, PopoverContent } from "../popover/popover";
import type { Clock } from "./clock";
import { isAllDay, type ScheduleItem, type SchedulePlace, spanOf } from "./items";
import type { Verdict } from "./judge";
import { PlaceForm } from "./place-form";
import { PlaceProblem } from "./problem";
import { MINUTE } from "./time-scale";
import { scheduleWords } from "./words";

export interface ItemDetailsProps<Item extends ScheduleItem> {
  item: Item | null;
  anchor: () => HTMLElement | null;
  onClose: () => void;
  clock: Clock;
  resources?: readonly { id: string; name: string }[];
  resourceLabel?: string;
  /** What it overlaps now. */
  problems?: readonly string[];
  judge?: (item: Item, place: SchedulePlace) => Verdict<ScheduleItem>;
  /** Leave it out when things cannot be moved. */
  onMove?: (item: Item, place: SchedulePlace) => void;
  children?: ReactNode;
}

/** Opens beside something on a schedule: what it is, and the way to move it without dragging. */
export function ItemDetails<Item extends ScheduleItem>({
  item,
  onClose,
  ...rest
}: ItemDetailsProps<Item>): ReactElement {
  // Keeps the words while it closes.
  const [last, setLast] = useState(item);
  if (item && item !== last) setLast(item);
  return (
    <Popover open={item !== null} onOpenChange={(open) => !open && onClose()}>
      {last && <Details key={last.id} item={last} onClose={onClose} {...rest} />}
    </Popover>
  );
}

function Details<Item extends ScheduleItem>({
  item,
  anchor,
  onClose,
  clock,
  resources,
  resourceLabel,
  problems = [],
  judge,
  onMove,
  children,
}: Omit<ItemDetailsProps<Item>, "item"> & { item: Item }): ReactElement {
  const words = useWords("schedule", scheduleWords);
  const [moving, setMoving] = useState(false);
  const { from, to } = spanOf(item, clock.timeZone);
  const row = resources?.find((each) => each.id === item.resource)?.name;
  const planned = item.planned && spanOf(item.planned, clock.timeZone);
  const late = planned && !isAllDay(item) ? Math.round((from - planned.from) / MINUTE) : 0;
  const canMove = Boolean(onMove) && !item.locked;
  return (
    <PopoverContent
      anchor={anchor}
      side="bottom"
      align="start"
      width={moving ? "auto" : "md"}
      title={moving ? words.moveNamed(item.title) : item.title}
      finalFocus={() => anchor() ?? true}
      footer={
        canMove && !moving ? (
          <Button variant="secondary" size="sm" onClick={() => setMoving(true)}>
            {words.moveTo}
          </Button>
        ) : undefined
      }
    >
      {moving && onMove ? (
        <PlaceForm
          item={item}
          place={{ start: item.start, end: item.end, resource: item.resource }}
          resources={resources}
          resourceLabel={resourceLabel}
          timeZone={clock.timeZone}
          judge={judge && ((place) => judge(item, place))}
          onCancel={() => setMoving(false)}
          onSubmit={(place) => {
            onClose();
            onMove(item, place);
          }}
        />
      ) : (
        <div className="flex flex-col gap-1.5 type-body-compact-01 text-popover-text">
          <span className="tabular-nums">
            {clock.when(item)}
            {!isAllDay(item) && ` (${clock.length((to - from) / MINUTE)})`}
          </span>
          {row && <span>{row}</span>}
          {item.note && <span>{item.note}</span>}
          {late !== 0 && planned && (
            <span>
              {(late > 0 ? words.later : words.earlier)(
                clock.length(Math.abs(late)),
                clock.times(planned.from, planned.to),
              )}
            </span>
          )}
          {item.travel && (
            <span>
              {[
                item.travel.before && words.travelBefore(clock.length(item.travel.before)),
                item.travel.after && words.travelAfter(clock.length(item.travel.after)),
              ]
                .filter(Boolean)
                .join(", ")}
            </span>
          )}
          {item.locked && <span>{words.isLocked}</span>}
          {problems.length > 0 && <PlaceProblem words={problems} className="self-start" />}
          {children}
        </div>
      )}
    </PopoverContent>
  );
}
