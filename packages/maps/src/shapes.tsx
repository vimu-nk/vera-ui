import { cn, useCount, useWords } from "@vera-ui/react/kit";
import { memo, type ReactElement, useMemo } from "react";
import {
  type Camera,
  circleSpots,
  kmPerPixel,
  type LngLat,
  nearX,
  type Size,
  toWorld,
  worldSize,
} from "./camera";
import type { MapArea, MapRoute } from "./types";
import { mapWords } from "./words";

/** A path in pixels at a whole step of zoom, measured from its own first spot, so it stays exact. */
function pathOf(
  points: readonly LngLat[],
  step: number,
  closed: boolean,
): { x: number; y: number; path: string } {
  const first = toWorld(points[0] ?? [0, 0]);
  const size = worldSize(step);
  let before = first.x;
  let path = "";
  let last = "";
  points.forEach((point, i) => {
    const at = toWorld(point);
    before = nearX(at.x, before);
    const spot = `${((before - first.x) * size).toFixed(1)},${((at.y - first.y) * size).toFixed(1)}`;
    if (spot === last) return;
    last = spot;
    path += `${i === 0 ? "M" : "L"}${spot}`;
  });
  return { ...first, path: closed ? `${path}Z` : path };
}

export const ROUTES = {
  default: "stroke-map-route",
  danger: "stroke-map-route-late",
  neutral: "stroke-map-route-quiet",
};
export const AREAS = {
  default: "fill-map-area stroke-map-area",
  warning: "fill-map-area-warning stroke-map-area-warning",
  danger: "fill-map-area-danger stroke-map-area-danger",
  neutral: "fill-map-area-neutral stroke-map-area-neutral",
};

/** The parts of one trip count as one. */
export const tripOf = (route: MapRoute): string => `route ${route.trip ?? route.id}`;

export function MapShapes({
  camera,
  size,
  routes,
  areas,
  lit,
  pressable,
}: {
  camera: Camera;
  size: Size;
  routes: readonly MapRoute[];
  areas: readonly MapArea[];
  /** The trip or the area that people point at or have open. */
  lit: string | null;
  /** A press on a line or an area finds it by its `data-shape`. */
  pressable: boolean;
}): ReactElement {
  const step = Math.ceil(camera.zoom);
  const oneTrip = routes.some((route) => tripOf(route) === lit);
  return (
    <svg
      aria-hidden="true"
      width={size.width}
      height={size.height}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {areas.map((area) => (
        <Placed
          key={area.id}
          points={area.border ?? circleSpots(area.around)}
          closed
          step={step}
          camera={camera}
          size={size}
        >
          {(path) => (
            <path
              d={path}
              data-shape={pressable ? `area ${area.id}` : undefined}
              vectorEffect="non-scaling-stroke"
              strokeWidth={lit === `area ${area.id}` ? 2.5 : 1.5}
              className={cn(
                AREAS[area.tone ?? "default"],
                "transition-[fill-opacity,stroke-width] duration-fast-02",
                pressable && "cursor-pointer [pointer-events:fill]",
              )}
              fillOpacity={lit === `area ${area.id}` ? 0.2 : 0.12}
            />
          )}
        </Placed>
      ))}
      {routes.map((route) => {
        const planned = route.state === "planned";
        const strong = tripOf(route) === lit;
        const wide = (planned ? 2 : 3.5) + (strong ? 1.5 : 0);
        return (
          <Placed
            key={route.id}
            points={route.points}
            step={step}
            camera={camera}
            size={size}
            className={cn(
              "transition-opacity duration-fast-02",
              // The others step back while people look at one.
              oneTrip && !strong && "opacity-35",
            )}
          >
            {(path) => (
              <>
                <path
                  d={path}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                  strokeWidth={wide + (planned ? 3 : 3.5)}
                  className="stroke-map-route-edge transition-[stroke-width] duration-fast-02"
                />
                <path
                  d={path}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                  strokeWidth={wide}
                  strokeDasharray={planned ? "2 6" : undefined}
                  className={cn(
                    ROUTES[route.tone ?? "default"],
                    "transition-[stroke-width] duration-fast-02",
                    route.state === "ahead" && "opacity-35",
                  )}
                />
                {/* A line is thin. This one cannot be seen, and is as wide as a finger needs. */}
                {pressable && (
                  <path
                    d={path}
                    data-shape={`route ${route.id}`}
                    vectorEffect="non-scaling-stroke"
                    fill="none"
                    stroke="transparent"
                    strokeWidth={20}
                    className="cursor-pointer [pointer-events:stroke]"
                  />
                )}
              </>
            )}
          </Placed>
        );
      })}
    </svg>
  );
}

function Placed({
  points,
  closed = false,
  step,
  camera,
  size,
  className,
  children,
}: {
  points: readonly LngLat[];
  closed?: boolean;
  step: number;
  camera: Camera;
  size: Size;
  className?: string;
  children: (path: string) => ReactElement;
}): ReactElement {
  const { x, y, path } = useMemo(() => pathOf(points, step, closed), [points, step, closed]);
  const world = worldSize(camera.zoom);
  const left = size.width / 2 + (nearX(x, camera.x) - camera.x) * world;
  const top = size.height / 2 + (y - camera.y) * world;
  return (
    <g
      className={className}
      transform={`translate(${left.toFixed(2)} ${top.toFixed(2)}) scale(${2 ** (camera.zoom - step)})`}
    >
      {children(path)}
    </g>
  );
}

const ROUND = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];

/** How far things are apart: a small ruler with the same notches as Vera's schedules. */
export const ScaleBar = memo(function ScaleBar({
  zoom,
  lat,
  miles,
}: {
  zoom: number;
  lat: number;
  miles: boolean;
}): ReactElement {
  const words = useWords("map", mapWords);
  const write = useCount();
  const per = kmPerPixel(zoom, lat) / (miles ? 1.609344 : 1);
  const small = miles ? 5280 : 1000;
  const inSmall = per * 110 < 1;
  const amount =
    [...ROUND].reverse().find((each) => (inSmall ? each / small : each) / per <= 110) ?? 1;
  const width = Math.round((inSmall ? amount / small : amount) / per);
  const measure = miles
    ? inSmall
      ? words.feet
      : words.miles
    : inSmall
      ? words.meters
      : words.kilometers;
  return (
    <span className="flex flex-col gap-0.5 type-label-01 text-map-control-text tabular-nums">
      <span>{measure(write(amount))}</span>
      <span
        aria-hidden
        className="relative block h-1.5 border-map-scale border-x border-b"
        style={{ width }}
      >
        <span className="absolute bottom-0 left-1/2 h-1 w-px bg-map-scale" />
        <span className="absolute bottom-0 left-1/4 h-0.5 w-px bg-map-scale" />
        <span className="absolute bottom-0 left-3/4 h-0.5 w-px bg-map-scale" />
      </span>
    </span>
  );
});
