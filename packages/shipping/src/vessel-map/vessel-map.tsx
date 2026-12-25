import { Boat } from "@phosphor-icons/react";
import {
  kmBetween,
  type LngLat,
  type MapContext,
  type MapPlace,
  type MapRoute,
  MapView,
  type MapViewProps,
  MapWithList,
} from "@vera-ui/maps";
import { formatExact, KeyValueList, useFormat } from "@vera-ui/react";
import { cn, type DateValue, resolveLocale } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { type CallTime, lateness, latest, momentOf } from "../lib/calls";
import type { Port } from "../lib/cargo";

/** A port on the map. */
export interface MapPort extends Port {
  at: LngLat;
}

export interface TrackedVessel {
  id: string;
  /** "Vera Horizon" */
  name: string;
  /** "612W" */
  voyage?: string;
  /** The name of the service that she sails. */
  service?: string;
  /** Her last known position, as longitude and latitude. */
  at: LngLat;
  /** When that was. Old positions turn gray and say how old they are. */
  seen?: DateValue;
  /** Where her bow points, in degrees from north. */
  heading?: number;
  /** In knots. */
  speed?: number;
  /** What she does now. @default "sailing" */
  state?: "sailing" | "waiting" | "alongside";
  /** The next port, or the one she is in. */
  next?: Port & { arrive: CallTime; timeZone?: string };
  /** The way she came, without where she is now. */
  sailed?: readonly LngLat[];
  /** The way to the next port and after it. */
  ahead?: readonly LngLat[];
}

interface VesselPlace extends MapPlace {
  vessel: TrackedVessel;
}

export interface VesselMapProps
  extends Pick<
    MapViewProps,
    "names" | "land" | "base" | "center" | "zoom" | "gestures" | "areas" | "className"
  > {
  /** Names the map, in Title Case: "Fleet Right Now". */
  label: string;
  /** The fleet, or a part of it. */
  vessels: readonly TrackedVessel[];
  /** Ports to show on the map. */
  ports?: readonly MapPort[];
  /** Shows the list of vessels beside the map, with a search. @default true */
  list?: boolean;
  selected?: string | null;
  /** The `id` of the vessel that is open at the start. */
  defaultSelected?: string | null;
  onSelect?: (id: string | null) => void;
  /** Under the facts of a vessel, such as a button to open her voyage. */
  renderDetails?: (vessel: TrackedVessel) => ReactNode;
  /** After this many minutes a position turns gray. At sea they come less often. @default 180 */
  staleAfter?: number;
  /** Hours that still count as on time, early or late. @default 2 */
  onTimeWithin?: number;
  /** From how many hours a delay is serious. @default 24 */
  lateFrom?: number;
  /** How tall it is, in pixels or any CSS length. @default 560 */
  height?: number | string;
}

const NONE: readonly never[] = [];
const KM_PER_MILE = 1.852;
/** 292 degrees is "WNW". */
const COMPASS = "N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW".split(" ");
const compass = (heading: number) =>
  COMPASS[Math.round((((heading % 360) + 360) % 360) / 22.5) % 16];
const nameOf = (port: Port) => port.name ?? port.code;

/**
 * The fleet at sea. Every vessel points where she goes. Choose one to see the way she came, the
 * way ahead, her next port and when she gets there. A position that is old turns gray and says
 * how old it is. Everything on the map is also in the list beside it.
 */
export function VesselMap({
  label,
  vessels,
  ports = NONE,
  list = true,
  selected: givenSelected,
  defaultSelected = null,
  onSelect,
  renderDetails,
  staleAfter = 180,
  onTimeWithin = 2,
  lateFrom = 24,
  names = NONE,
  height = 560,
  ...map
}: VesselMapProps): ReactElement {
  const settings = useFormat();
  const locale = resolveLocale(settings.locale);
  const [own, setOwn] = useState(defaultSelected);
  const selected = givenSelected === undefined ? own : givenSelected;
  const chosen = vessels.find((each) => each.id === selected);

  const places = useMemo(
    () =>
      vessels.map((vessel): VesselPlace => {
        const { next, state = "sailing" } = vessel;
        const late = next
          ? lateness(latest(next.arrive) - momentOf(next.arrive.planned), {
              onTimeWithin,
              lateFrom,
            })
          : null;
        const where =
          state === "waiting"
            ? `Waiting off ${next ? nameOf(next) : "Port"}`
            : state === "alongside"
              ? `In ${next ? nameOf(next) : "Port"}`
              : next
                ? `To ${nameOf(next)}`
                : "At Sea";
        return {
          id: vessel.id,
          at: vessel.at,
          title: vessel.name,
          note: [vessel.voyage, vessel.service].filter(Boolean).join(", ") || undefined,
          status: [where, late?.words].filter(Boolean).join(", "),
          tone: late?.tone === "bad" ? "danger" : late?.tone === "warn" ? "warning" : "default",
          heading: vessel.heading,
          moving: true,
          shape: "vessel",
          icon: Boat,
          seen: vessel.seen,
          vessel,
        };
      }),
    [vessels, onTimeWithin, lateFrom],
  );
  const routes = useMemo((): MapRoute[] => {
    if (!chosen) return [];
    const { sailed = [], ahead = [], at, name } = chosen;
    return [
      ...(ahead.length > 0
        ? [
            {
              id: "ahead",
              label: `The way ahead of ${name}`,
              points: [at, ...ahead],
              state: "planned" as const,
            },
          ]
        : []),
      ...(sailed.length > 0
        ? [
            {
              id: "sailed",
              label: `The way ${name} came`,
              points: [...sailed, at],
              state: "actual" as const,
            },
          ]
        : []),
    ];
  }, [chosen]);
  const next = chosen?.next?.code;
  // The name of her next port comes first, so no other name takes its place.
  const allNames = useMemo(
    () => [
      ...[...ports]
        .sort((a, b) => Number(b.code === next) - Number(a.code === next))
        .map((port) => ({ at: port.at, text: nameOf(port), kind: "spot" as const })),
      ...names,
    ],
    [names, ports, next],
  );

  const facts = ({ vessel }: VesselPlace) => {
    const { next, ahead = [], state = "sailing" } = vessel;
    const zone = next?.timeZone ?? settings.timeZone;
    const port = next && ports.find((each) => each.code === next.code);
    const miles = port && state === "sailing" ? milesTo(vessel.at, ahead, port.at) : null;
    const moment = next && latest(next.arrive);
    const plan = next && momentOf(next.arrive.planned);
    const items = [
      next && {
        label: next.arrive.actual === undefined ? "Next Port" : "Port",
        value: nameOf(next),
      },
      moment !== undefined && {
        label: next?.arrive.actual === undefined ? "Arrives" : "Arrived",
        value: formatExact(moment, locale, zone),
      },
      plan !== undefined &&
        plan !== moment && {
          label: "Planned",
          value: formatExact(plan, locale, zone),
        },
      miles !== null && {
        label: "Still to Sail",
        value: `${Math.round(miles).toLocaleString(locale)} nautical miles`,
      },
      vessel.speed !== undefined &&
        state === "sailing" && {
          label: "Speed",
          value: `${vessel.speed.toLocaleString(locale)} kn${vessel.heading === undefined ? "" : `, ${compass(vessel.heading)}`}`,
        },
    ].filter((each) => each !== false && each !== undefined);
    return (
      <div className="flex flex-col items-start gap-3">
        <KeyValueList layout="beside" items={items} className="w-full" />
        {renderDetails?.(vessel)}
      </div>
    );
  };

  const shared = {
    ...map,
    label,
    places,
    routes,
    names: allNames,
    staleAfter,
    height,
    selected,
    onSelect: (id: string | null) => {
      if (givenSelected === undefined) setOwn(id);
      onSelect?.(id);
    },
    renderDetails: facts,
    children: (context: MapContext) => (
      <>
        <Ports ports={ports} map={context} next={next} />
        <ShowWay vessel={chosen} map={context} />
      </>
    ),
  };
  if (!list) return <MapView<VesselPlace> {...shared} />;
  return (
    <MapWithList<VesselPlace>
      {...shared}
      noun="Vessels"
      searchText={({ vessel }) => (vessel.next ? `${nameOf(vessel.next)} ${vessel.next.code}` : "")}
    />
  );
}

/** Along the way ahead, up to the port, in nautical miles. */
function milesTo(at: LngLat, ahead: readonly LngLat[], port: LngLat): number {
  let best = { far: Number.POSITIVE_INFINITY, at: -1 };
  ahead.forEach((spot, i) => {
    const far = kmBetween(spot, port);
    if (far < best.far) best = { far, at: i };
  });
  const way = [at, ...ahead.slice(0, best.at + 1), port];
  return (
    way.slice(1).reduce((sum, spot, i) => sum + kmBetween(way[i] as LngLat, spot), 0) / KM_PER_MILE
  );
}

/** Small squares under the vessels. The next port of the chosen vessel is filled. */
function Ports({
  ports,
  map,
  next,
}: {
  ports: readonly MapPort[];
  map: MapContext;
  next: string | undefined;
}): ReactElement {
  return (
    <>
      {ports.map((port) => {
        const { x, y } = map.toPixels(port.at);
        if (x < -20 || y < -20 || x > map.width + 20 || y > map.height + 20) return null;
        return (
          <span
            key={port.code}
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-0 left-0 size-2 rounded-[2px] border-[1.5px] transition-[scale,background-color] duration-fast-02",
              port.code === next
                ? "scale-150 border-map-marker-edge bg-map-marker"
                : "border-map-marker-neutral bg-map-land",
            )}
            style={{ translate: `${(x - 4).toFixed(1)}px ${(y - 4).toFixed(1)}px` }}
          />
        );
      })}
    </>
  );
}

/** Steps back so that the whole way can be seen, when a vessel is chosen and it can't. */
function ShowWay({ vessel, map }: { vessel: TrackedVessel | undefined; map: MapContext }): null {
  const live = useRef({ vessel, map });
  live.current = { vessel, map };
  const id = vessel?.id;
  const first = useRef(true);
  useEffect(() => {
    const start = first.current;
    first.current = false;
    if (id === undefined) return;
    // After the map itself brought her into view.
    const wait = requestAnimationFrame(() => {
      const { vessel: now, map: at } = live.current;
      if (!now) return;
      const way = [...(now.sailed ?? []), now.at, ...(now.ahead ?? [])];
      const inside = way.every((spot) => {
        const { x, y } = at.toPixels(spot);
        return x > 20 && y > 20 && x < at.width - 20 && y < at.height - 20;
      });
      if (!inside && way.length > 1) at.show(way, { instant: start });
    });
    return () => cancelAnimationFrame(wait);
  }, [id]);
  return null;
}
