import { MapPin } from "@phosphor-icons/react";
import { Icon } from "@vera-ui/react";
import { cn, hint, useCount, useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { PANEL } from "./controls";
import { FILL, isMoving } from "./marker";
import { AREAS, ROUTES } from "./shapes";
import type { MapArea, MapKind, MapPlace, MapRoute } from "./types";
import { mapWords } from "./words";

interface OnTheMap {
  places: readonly MapPlace[];
  routes: readonly MapRoute[];
  areas: readonly MapArea[];
}

/**
 * Says what is on the map, and hides one sort of thing with a press. Each row draws its mark from
 * the first thing of its kind, so the key never says something else than the map. In full screen
 * it lies on the map and counts.
 */
export function MapKey({
  kinds,
  off,
  onToggle,
  panel,
  ...all
}: OnTheMap & {
  kinds: readonly MapKind[];
  off: ReadonlySet<string>;
  onToggle: (kind: string) => void;
  panel: boolean;
}): ReactElement {
  const words = useWords("map", mapWords);
  const write = useCount();
  const showing = kinds.filter((kind) => !off.has(kind.id)).length;
  const list = (
    <ul
      aria-label={words.key}
      className={cn("m-0 flex list-none p-0", panel ? "flex-col" : "flex-wrap gap-x-1 gap-y-0.5")}
    >
      {kinds.map((kind) => {
        const hidden = off.has(kind.id);
        const last = !hidden && showing === 1;
        const mine = <Each extends { kind?: string }>(each: readonly Each[]) =>
          each.filter((one) => one.kind === kind.id);
        const places = mine(all.places);
        const routes = mine(all.routes);
        const areas = mine(all.areas);
        return (
          <li key={kind.id} {...hint(last ? words.lastKind : undefined)}>
            <button
              type="button"
              aria-pressed={!hidden}
              aria-disabled={last || undefined}
              onClick={() => !last && onToggle(kind.id)}
              className={cn(
                "flex min-h-7 w-full cursor-pointer items-center gap-2 rounded-[4px] bg-transparent px-1.5 text-start type-label-01 outline-none transition-colors duration-fast-02 hover:bg-layer-01-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-map-ring aria-disabled:cursor-default pointer-coarse:min-h-10",
                hidden ? "text-map-tip-text" : "text-map-tip-title",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "flex w-5 shrink-0 items-center justify-center transition-opacity duration-fast-02",
                  hidden && "opacity-40",
                )}
              >
                <Mark place={places[0]} route={routes[0]} area={areas[0]} />
              </span>
              <span className={cn(hidden && "line-through decoration-1")}>{kind.name}</span>
              {panel && (
                <span className="ms-auto ps-4 text-map-tip-text tabular-nums">
                  {write(places.length + routes.length + areas.length)}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
  if (!panel) return <div className="border-map-border border-t px-2 py-1.5">{list}</div>;
  return (
    <div
      data-map-still=""
      className={cn(PANEL, "absolute start-3 top-3 z-40 flex max-w-[60%] flex-col gap-1 p-1.5")}
    >
      <p aria-hidden className="px-1.5 pt-1 type-label-01 font-semibold text-map-tip-title">
        {words.key}
      </p>
      {list}
    </div>
  );
}

function Mark({
  place,
  route,
  area,
}: {
  place?: MapPlace;
  route?: MapRoute;
  area?: MapArea;
}): ReactElement | null {
  if (place)
    return (
      <span
        className={cn(
          "flex size-4 items-center justify-center",
          isMoving(place) ? "rounded-full" : "rounded-[3px]",
          // Late vans are still vans: their tone is not a kind of thing.
          FILL.default,
        )}
      >
        <Icon icon={place.icon ?? MapPin} size="sm" weight="fill" className="size-2.5" />
      </span>
    );
  if (!route && !area) return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 20 14" className="h-3.5 w-5" strokeLinecap="round">
      {route ? (
        <path
          d="M2 7H18"
          fill="none"
          strokeWidth={route.state === "planned" ? 2 : 3.5}
          strokeDasharray={route.state === "planned" ? "2 5" : undefined}
          className={cn(ROUTES[route.tone ?? "default"], route.state === "ahead" && "opacity-35")}
        />
      ) : (
        <rect
          x={3}
          y={1}
          width={14}
          height={12}
          rx={2}
          strokeWidth={1.5}
          fillOpacity={0.12}
          className={AREAS[area?.tone ?? "default"]}
        />
      )}
    </svg>
  );
}
