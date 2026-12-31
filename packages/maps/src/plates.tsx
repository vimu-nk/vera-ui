import { Octagon } from "@phosphor-icons/react";
import { Icon } from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import { type KeyboardEvent, type ReactElement, useState } from "react";
import { alongWay, circleSpots, type LngLat, type Size } from "./camera";
import { TAKEN } from "./controls";
import { PLATE } from "./marker";
import { tripOf } from "./shapes";
import type { MapArea, MapContext, MapRoute } from "./types";
import { mapWords } from "./words";

interface Plate {
  key: string;
  label: string;
  status?: string;
  late: boolean;
  /** Always there, or only while people look at its line. */
  shown: boolean;
  /** It covers no marker. */
  free: boolean;
  lit: boolean;
  x: number;
  y: number;
  /** Where its card opens. */
  at: LngLat;
  spots: readonly LngLat[];
}

/**
 * The words of routes and areas, and with them the way in for the keyboard: every line has a
 * button here. The ones without a status are only seen while their line is in use.
 */
export function ShapePlates({
  routes,
  areas,
  toPixels,
  world,
  size,
  taken,
  lit,
  open,
  onLight,
  onOpen,
  onShow,
}: {
  routes: readonly MapRoute[];
  areas: readonly MapArea[];
  toPixels: MapContext["toPixels"];
  world: number;
  size: Size;
  /** Where markers stand, so that a plate looks for another spot on its line. */
  taken: readonly { x: number; y: number }[];
  lit: string | null;
  /** The one with an open card. */
  open: string | null;
  onLight: (key: string | null) => void;
  /** Without it, the plates are only words. */
  onOpen?: (key: string, at: LngLat) => void;
  onShow: (spots: readonly LngLat[]) => void;
}): ReactElement | null {
  const words = useWords("map", mapWords);
  const [tab, setTab] = useState(0);
  const isIn = ({ x, y }: { x: number; y: number }) =>
    x > 0 && y > 0 && x < size.width && y < size.height;
  /** Where the map ends on the right, at this height: the buttons take a part of it. */
  const edgeAt = (y: number) => (y < TAKEN.high ? size.width - TAKEN.wide : size.width);

  const ways = routes.flatMap((route): Plate[] => {
    // A status stands for the whole trip, so its plate may also lie on another part of it.
    const others = route.status
      ? routes.filter((each) => each !== route && tripOf(each) === tripOf(route))
      : [];
    const parts = [route, ...others].map((each) => alongWay(each.points));
    const spots = parts.flatMap((part) => part.spots);
    if (!route.label || spots.length === 0) return [];
    // How long the trip is on the screen. A plate that is nearly as long only hides it.
    const reach = parts.reduce((sum, part) => sum + part.reach, 0) * world;
    const wide = (route.status ?? route.label).length * 6.6 + 34;
    const options = spots
      .map((at) => ({ at, ...toPixels(at) }))
      .filter((spot) => isIn(spot) && spot.x > wide / 2 && spot.x < edgeAt(spot.y) - wide / 2);
    const free = options.find(
      (spot) =>
        !taken.some(
          (each) => Math.abs(each.x - spot.x) < wide / 2 + 18 && Math.abs(each.y - spot.y) < 34,
        ),
    );
    const spot = free ?? options[0];
    const at = spot?.at ?? (spots[0] as LngLat);
    return [
      {
        key: `route ${route.id}`,
        label: route.label,
        status: route.status,
        late: route.tone === "danger",
        shown: route.status !== undefined && free !== undefined && reach > wide * 1.2,
        free: free !== undefined,
        lit: tripOf(route) === lit,
        ...(spot ?? toPixels(at)),
        at,
        spots: route.points,
      },
    ];
  });
  const zones = areas.flatMap((area): Plate[] => {
    const spots = area.border ?? circleSpots(area.around);
    if (!area.label || spots.length === 0) return [];
    const points = spots.map(toPixels);
    const left = Math.min(...points.map((p) => p.x));
    const right = Math.max(...points.map((p) => p.x));
    const top = Math.min(...points.map((p) => p.y));
    // In the middle of the area, but not under the buttons while there is room beside them.
    const last = edgeAt(top) - area.label.length * 3.4 - 12;
    const x = Math.min((left + right) / 2, Math.max(left, last));
    return [
      {
        key: `area ${area.id}`,
        label: area.label,
        late: false,
        shown: right - left >= area.label.length * 6 && x > -100 && x < size.width + 100,
        free: true,
        lit: lit === `area ${area.id}`,
        x,
        y: top,
        at: spots[0] as LngLat,
        spots,
      },
    ];
  });
  const plates = [...zones, ...ways];
  if (plates.length === 0) return null;
  const stop = Math.min(tab, plates.length - 1);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!way) return;
    event.preventDefault();
    const next = (stop + way + plates.length) % plates.length;
    setTab(next);
    const buttons = event.currentTarget.closest("ul")?.querySelectorAll("button");
    buttons?.[next]?.focus({ preventScroll: true });
  };
  return (
    <ul aria-label={words.routesAndAreas} className="m-0 list-none p-0">
      {plates.map((plate, i) => {
        const half = (plate.status ?? plate.label).length * 3.4 + 16;
        const shown =
          plate.shown || (plate.lit && plate.free && !plate.status) || plate.key === open;
        const edge = edgeAt(plate.y);
        // A plate that stands on the map goes with it. One that waits stays inside, or the browser
        // would scroll the map to it when the keyboard gets there.
        const x = plate.shown ? plate.x : Math.max(half, Math.min(edge - half, plate.x));
        const y = plate.shown ? plate.y : Math.max(16, Math.min(size.height - 16, plate.y));
        const inside = (
          <>
            {plate.late && plate.status && (
              <Icon icon={Octagon} size="sm" weight="fill" className="size-3.5 shrink-0" />
            )}
            {plate.status && <span className="sr-only">{`${plate.label}, `}</span>}
            {plate.status ?? plate.label}
          </>
        );
        const look = cn(
          PLATE,
          "flex h-6 items-center gap-1 outline-none transition-opacity duration-fast-02",
          plate.status && "font-medium",
          plate.late &&
            plate.status &&
            "border-map-marker-edge bg-support-danger-label-bg text-support-danger-label-text",
          !shown && "pointer-events-none opacity-0",
        );
        return (
          <li
            key={plate.key}
            className={cn("absolute top-0 left-0", plate.lit && "z-[4]")}
            style={{ translate: `calc(${x.toFixed(1)}px - 50%) calc(${y.toFixed(1)}px - 50%)` }}
          >
            {onOpen ? (
              <button
                type="button"
                data-plate={plate.key}
                data-map-still=""
                aria-expanded={plate.key === open}
                tabIndex={i === stop ? 0 : -1}
                onClick={() => onOpen(plate.key, plate.at)}
                onKeyDown={onKeyDown}
                onFocus={(event) => {
                  setTab(i);
                  if (!event.currentTarget.matches(":focus-visible")) return;
                  onLight(plate.key);
                  if (!isIn(plate)) onShow(plate.spots);
                }}
                onBlur={() => onLight(null)}
                className={cn(
                  look,
                  "cursor-pointer hover:border-map-control-text focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-map-ring",
                )}
              >
                {inside}
              </button>
            ) : (
              <span className={cn(look, "pointer-events-none")}>{inside}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
