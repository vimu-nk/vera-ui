import { CaretRight, X } from "@phosphor-icons/react";
import { Button, Icon } from "@vera-ui/react";
import { cn, hint, useWords } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useEffect, useId, useRef } from "react";
import type { LngLat, Size } from "./camera";
import type { MapPlace } from "./types";
import { useGlide, type Ways } from "./use-glide";
import { mapWords } from "./words";

const WIDE = 272;
const HERE: LngLat = [0, 0];
const nobody: Ways = new Map();

/**
 * What a marker is, beside the marker. It stays inside the map and moves with it. On a small map
 * it lies along the lower edge, so it never hides the place it is about.
 */
export function MapCard({
  title,
  x,
  y,
  size,
  note,
  status,
  children,
  onClose,
  focus,
  follows,
}: {
  title: string;
  x: number;
  y: number;
  size: Size;
  note?: ReactNode;
  status?: ReactNode;
  children?: ReactNode;
  onClose: () => void;
  focus: boolean;
  /** The card goes along with something that moves. */
  follows?: { id: string; at: LngLat; ways: Ways; world: number };
}): ReactElement {
  const words = useWords("map", mapWords);
  const id = useId();
  const box = useRef<HTMLElement>(null);
  // Only the first time: a card that is already open keeps the focus where people put it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    if (focus) box.current?.focus({ preventScroll: true });
  }, []);
  const low = size.width < 560;
  useGlide(
    box,
    follows?.ways ?? nobody,
    follows?.id ?? "",
    follows?.at ?? HERE,
    follows?.world ?? 0,
    low,
  );
  const side = x + 28 + WIDE < size.width - 56 ? "end" : "start";
  return (
    <section
      ref={box}
      tabIndex={-1}
      aria-labelledby={id}
      data-map-still=""
      data-map-scrolls=""
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        onClose();
      }}
      className={cn(
        "absolute z-50 flex max-h-[70%] animate-enter flex-col overflow-y-auto rounded-map border border-map-control-border bg-map-tip shadow-overlay outline-none focus-visible:outline-2 focus-visible:outline-map-ring",
        low && "inset-x-2 bottom-2",
      )}
      style={
        low
          ? undefined
          : {
              width: WIDE,
              left: 0,
              top: 0,
              translate: `${Math.round(side === "end" ? x + 24 : x - 24 - WIDE)}px clamp(8px, calc(${Math.round(y)}px - 50%), calc(${Math.round(size.height)}px - 100% - 8px))`,
            }
      }
    >
      <div className="flex items-start gap-2 p-3">
        <div className="flex min-w-0 grow flex-col gap-0.5">
          <p id={id} className="type-heading-01 text-map-tip-title">
            {title}
          </p>
          {note && <div className="type-body-01 text-map-tip-text">{note}</div>}
          {status}
        </div>
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={words.close}
          onClick={onClose}
          className="-me-1 -mt-1 shrink-0"
          startIcon={<Icon icon={X} />}
          {...hint(words.close)}
        />
      </div>
      {children && <div className="border-map-control-border border-t p-3">{children}</div>}
    </section>
  );
}

/** The places in a group that no zoom can pull apart, such as trucks in the same yard. */
export function GroupList({
  places,
  note,
  onPick,
}: {
  places: readonly MapPlace[];
  note: (place: MapPlace) => string;
  onPick: (id: string) => void;
}): ReactElement {
  return (
    <ul className="-m-3 flex flex-col divide-y divide-map-control-border">
      {places.map((place) => (
        <li key={place.id}>
          <button
            type="button"
            onClick={() => onPick(place.id)}
            className="flex w-full cursor-pointer items-center gap-2 bg-transparent px-3 py-2 text-start outline-none hover:bg-layer-01-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-map-ring"
          >
            <span className="flex min-w-0 grow flex-col">
              <span className="type-body-01 font-medium text-map-tip-title">{place.title}</span>
              {note(place) && (
                <span className="type-label-01 text-map-tip-text">{note(place)}</span>
              )}
            </span>
            <Icon icon={CaretRight} size="sm" className="shrink-0 text-map-tip-text" />
          </button>
        </li>
      ))}
    </ul>
  );
}
