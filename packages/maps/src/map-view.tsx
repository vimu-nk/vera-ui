import { ArrowClockwise } from "@phosphor-icons/react";
import { Button, Icon, type Status, StatusIndicator, useFormat } from "@vera-ui/react";
import {
  clockWords,
  cn,
  formatAgo,
  MINUTE,
  prefersReducedMotion,
  readDate,
  useNow,
  useWords,
  writeLength,
} from "@vera-ui/react/kit";
import {
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type Bounds,
  type Camera,
  circleSpots,
  fitTo,
  type LngLat,
  leastZoom,
  MAX_ZOOM,
  nearX,
  type Size,
  toLngLat,
  toWorld,
  worldSize,
} from "./camera";
import { MapControls } from "./controls";
import { groupPlaces, namesThatFit, type PlacedMarker } from "./groups";
import { GroupList, MapCard } from "./map-card";
import { GroupMarker, Marker } from "./marker";
import { PlainBase } from "./plain/plain-base";
import { type MapBase, type StreetDetail, useMapSettings } from "./settings";
import { MapShapes, ScaleBar } from "./shapes";
import { StreetBase } from "./streets/street-base";
import type { MapArea, MapContext, MapPlace, MapRoute, MapTone } from "./types";
import { useCamera } from "./use-camera";
import { mapWords } from "./words";

/** A name on the plain map, such as a town. */
export interface MapName {
  /** Longitude, then latitude. */
  at: LngLat;
  /** The name, as people there write it. */
  text: string;
  /**
   * Seas and countries are larger and spaced out. A "spot" is a town without its dot, for places
   * that you draw yourself. @default "town"
   */
  kind?: "town" | "spot" | "region" | "water";
  /** Shows from this zoom on. @default 0 */
  from?: number;
}

/** What a map lets an app do from outside, through its `ref`. */
export type MapHandle = Pick<MapContext, "show"> & {
  zoomBy: (by: number) => void;
  /** Moves the map only when a spot is near the edge or outside of it. */
  keep: (at: LngLat) => void;
};

export interface MapViewProps<Place extends MapPlace = MapPlace> {
  /** Names the map, in Title Case: "Fleet Right Now". */
  label: string;
  /** What stands or moves on the map. */
  places?: readonly Place[];
  /** Ways between places. */
  routes?: readonly MapRoute[];
  /** Zones, as circles or with a border of their own. */
  areas?: readonly MapArea[];
  /** Town, country and sea names for the plain map. Streets bring their own. */
  names?: readonly MapName[];
  /** More exact coast lines for the plain map, as lists of rings (GeoJSON MultiPolygon). */
  land?: readonly (readonly (readonly LngLat[])[])[];
  /** Vera's own plain world, or streets from a map service. @default from MapSettings, else "plain" */
  base?: MapBase;
  /** What a street map leaves out, such as `["buildings"]`. @default from MapSettings */
  hide?: readonly StreetDetail[];
  /**
   * The names on a street map: "latin", "local" for both, or a language code such as "de".
   * @default from MapSettings, else "latin"
   */
  language?: string;
  /** Where the map starts. Without it, it shows everything on it. */
  center?: LngLat;
  /** How close to start: 0 is the whole world, 5 a country, 10 a city. */
  zoom?: number;
  /** Keeps people inside a country or a city: west, south, east, north. */
  within?: Bounds;
  /** The `id` of the place that is open, when your app keeps it. */
  selected?: string | null;
  /** The `id` of the place that is open at the start. */
  defaultSelected?: string | null;
  /** Called with the `id` of a place, or `null` when it's closed. */
  onSelect?: (id: string | null) => void;
  /** What a selected place shows in its card, under its title and status. `null` for nothing. */
  renderDetails?: (place: Place) => ReactNode;
  /** Leave the card out when the details are somewhere else on the page. @default true */
  card?: boolean;
  /** Points at a place, such as the row under the pointer in a list. */
  highlighted?: string | null;
  /** Called when people point at a place. */
  onHighlight?: (id: string | null) => void;
  /** Joins places that are close to each other. @default true */
  group?: boolean;
  /** After this many minutes a position turns gray and says how old it is. @default 10 */
  staleAfter?: number;
  /**
   * "page" lets the page scroll over the map until people press the map or hold Ctrl, and needs
   * two fingers on a phone. "free" is for a map that fills the screen. @default "page"
   */
  gestures?: "page" | "free";
  /** Height, as a number of pixels or any CSS length. @default 420 */
  height?: number | string;
  /** Things of your own on the map, placed with `toPixels`. */
  children?: (map: MapContext) => ReactNode;
  /** The part of the world that can be seen, a moment after it stops moving. */
  onMove?: (bounds: Bounds, zoom: number) => void;
  /** A press on the map itself, not on something that is on it. */
  onPress?: (at: LngLat) => void;
  ref?: Ref<MapHandle>;
  className?: string;
}

const STATUS: Record<MapTone, Status> = {
  default: "info",
  success: "success",
  warning: "warning",
  danger: "danger",
  neutral: "neutral",
};
const NONE: readonly never[] = [];

/** Places, routes and areas on a map in the colors of the app. */
export function MapView<Place extends MapPlace = MapPlace>({
  label,
  places = NONE,
  routes = NONE,
  areas = NONE,
  names = NONE,
  land,
  base,
  hide,
  language,
  center,
  zoom,
  within,
  selected: selectedProp,
  defaultSelected = null,
  onSelect,
  renderDetails,
  card = true,
  highlighted,
  onHighlight,
  group = true,
  staleAfter = 10,
  gestures = "page",
  height = 420,
  children,
  onMove,
  onPress,
  ref,
  className,
}: MapViewProps<Place>): ReactElement {
  const words = useWords("map", mapWords);
  const clock = useWords("clock", clockWords);
  const settings = useMapSettings();
  const { units, locale } = useFormat();
  const now = useNow();
  const helpId = useId();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const selected = selectedProp === undefined ? ownSelected : selectedProp;
  const [opened, setOpened] = useState<readonly string[] | null>(null);
  const [tab, setTab] = useState<string | null>(null);
  const [byHand, setByHand] = useState(false);
  const [notice, setNotice] = useState("");
  const [streets, setStreets] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const wanted = base ?? settings.base;
  const plain = wanted === "plain" || streets !== "ready";
  const most = MAX_ZOOM[wanted === "plain" || streets === "failed" ? "plain" : "streets"];

  const quiet = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onPageScroll = useCallback(
    (how: "wheel" | "touch") => {
      const mac = /Mac|iPhone|iPad/.test(navigator.platform);
      setNotice(how === "touch" ? words.twoFingers : words.holdToZoom(mac ? "⌘" : "Ctrl"));
      clearTimeout(quiet.current);
      quiet.current = setTimeout(() => setNotice(""), 1400);
    },
    [words],
  );
  useEffect(() => () => clearTimeout(quiet.current), []);

  const [startX, startY] = center ?? [0, 0];
  const start = useMemo(
    (): Camera => ({ ...toWorld([startX, startY]), zoom: zoom ?? (center ? 9 : 1) }),
    [startX, startY, zoom, center],
  );
  const { camera, jump, fly, nudge, zoomBy, moving } = useCamera(
    box,
    size,
    start,
    most,
    onPageScroll,
    within,
  );

  const everything = useCallback(
    (): LngLat[] => [
      ...places.map((place) => place.at),
      ...routes.flatMap((route) => route.points),
      ...areas.flatMap((area) => area.border ?? circleSpots(area.around)),
    ],
    [places, routes, areas],
  );

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () =>
      setSize((old) =>
        old.width === el.clientWidth && old.height === el.clientHeight
          ? old
          : { width: el.clientWidth, height: el.clientHeight },
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The first view: where the app says, or everything. After that it is the person's.
  const placed = useRef(false);
  useLayoutEffect(() => {
    if (placed.current || size.width === 0) return;
    placed.current = true;
    if (center) return;
    const fit = fitTo(everything(), size, most);
    if (fit) jump(zoom === undefined ? fit : { ...fit, zoom });
  }, [size, center, everything, jump, most, zoom]);

  const show = useCallback<MapContext["show"]>(
    (spots, options = {}) => {
      const one = typeof spots[0] === "number";
      const list = (one ? [spots] : spots) as readonly LngLat[];
      const goal = one
        ? { ...toWorld(list[0] as LngLat), zoom: options.zoom ?? camera.zoom }
        : fitTo(list, size, most);
      if (goal) (options.instant ? jump : fly)(goal);
    },
    [camera.zoom, size, most, fly, jump],
  );

  const world = worldSize(camera.zoom);
  const bounds = useMemo((): Bounds => {
    const half = { x: size.width / 2 / world, y: size.height / 2 / world };
    const wide = half.x >= 0.5;
    const [west, north] = toLngLat(camera.x - half.x, camera.y - half.y);
    const [east, south] = toLngLat(camera.x + half.x, camera.y + half.y);
    return wide ? [-180, south, 180, north] : [west, south, east, north];
  }, [camera, size, world]);
  const tellMove = useRef(onMove);
  tellMove.current = onMove;
  useEffect(() => {
    if (size.width === 0) return;
    const wait = setTimeout(() => tellMove.current?.(bounds, camera.zoom), 120);
    return () => clearTimeout(wait);
  }, [bounds, camera.zoom, size.width]);

  // Markers are laid out around a spot that only moves once in a while. In between, the whole
  // layer slides, so moving the map does not draw every marker again.
  const stepX = Math.max(1, size.width) / world;
  const stepY = Math.max(1, size.height) / world;
  const middleX = Math.round(camera.x / stepX) * stepX;
  const middleY = Math.round(camera.y / stepY) * stepY;
  const markers = useMemo(() => {
    const all = groupPlaces(places, { x: middleX, y: middleY }, camera.zoom, group, selected);
    return all.filter(
      ({ x, y }) => Math.abs(x) < size.width * 1.2 + 60 && Math.abs(y) < size.height * 1.2 + 60,
    );
  }, [places, middleX, middleY, camera.zoom, group, selected, size]);
  const named = useMemo(() => namesThatFit(markers), [markers]);
  const slide = {
    x: size.width / 2 - (camera.x - middleX) * world,
    y: size.height / 2 - (camera.y - middleY) * world,
  };

  const ageOf = (place: MapPlace): string | undefined => {
    if (place.seen === undefined) return;
    const minutes = (now - Number(readDate(place.seen))) / MINUTE;
    if (minutes < staleAfter) return;
    return minutes < 1440
      ? writeLength(minutes < 60 ? minutes : Math.round(minutes / 60) * 60, clock)
      : clock.days(Math.round(minutes / 1440));
  };
  const spokenOf = (place: MapPlace) =>
    [
      place.title,
      place.status,
      place.seen !== undefined &&
        words.positionFromInside(formatAgo(readDate(place.seen), now, locale)),
    ]
      .filter(Boolean)
      .join(", ");

  const select = (id: string | null) => {
    setOpened(null);
    if (id === selected) return;
    setOwnSelected(id);
    onSelect?.(id);
  };
  const focusMarker = (key: string) =>
    requestAnimationFrame(() =>
      box.current
        ?.querySelector<HTMLElement>(`[data-marker="${CSS.escape(key)}"]`)
        ?.focus({ preventScroll: true }),
    );
  const close = () => {
    const back = selected ?? tab;
    select(null);
    if (byHand && back) focusMarker(back);
  };

  const pick = (id: string) => {
    if (box.current?.hasAttribute("data-moving")) return;
    setByHand(true);
    select(id === selected ? null : id);
  };
  const openGroup = (key: string) => {
    const found = markers.find((marker) => marker.key === key);
    if (!found || box.current?.hasAttribute("data-moving")) return;
    const fit = fitTo(
      found.places.map((place) => place.at),
      size,
      most + 2,
      90,
    );
    setByHand(true);
    // Standing on the same spot: no zoom pulls them apart, so they come as a list.
    if (!fit || fit.zoom > most || camera.zoom >= most - 0.1) {
      select(null);
      setOpened(found.places.map((place) => place.id));
      return;
    }
    fly({ ...fit, zoom: Math.max(camera.zoom + 1, Math.min(fit.zoom, most)) });
    // The group is gone after this, so the focus goes to the first place that was in it.
    const first = found.places[0];
    if (first)
      setTimeout(
        () => {
          if (document.activeElement === document.body) focusMarker(first.id);
        },
        prefersReducedMotion(box.current) ? 50 : 900,
      );
  };
  // The markers read these through a ref, so they are not drawn again when nothing on them changed.
  const live = useRef({ pick, openGroup, markers, select });
  live.current = { pick, openGroup, markers, select };
  const onPick = useCallback((id: string) => live.current.pick(id), []);
  const onOpenGroup = useCallback((key: string) => live.current.openGroup(key), []);
  const onMarkerKey = useCallback((event: KeyboardEvent, key: string) => {
    const way = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[
      event.key
    ];
    if (event.key === "Escape") return live.current.select(null);
    if (!way) return;
    event.preventDefault();
    event.stopPropagation();
    const from = live.current.markers.find((marker) => marker.key === key);
    if (!from) return;
    const [wx = 0, wy = 0] = way;
    let best: { key: string; far: number; x: number; y: number } | undefined;
    for (const marker of live.current.markers) {
      const dx = marker.x - from.x;
      const dy = marker.y - from.y;
      const along = dx * wx + dy * wy;
      const across = Math.abs(dx * wy) + Math.abs(dy * wx);
      if (marker.key === key || along <= 0) continue;
      const far = along + across * 2;
      if (!best || far < best.far) best = { key: marker.key, far, x: marker.x, y: marker.y };
    }
    if (!best) return;
    setTab(best.key);
    box.current
      ?.querySelector<HTMLElement>(`[data-marker="${CSS.escape(best.key)}"]`)
      ?.focus({ preventScroll: true });
  }, []);
  // A marker that gets the focus outside the view comes into it.
  const focusKey = (key: string) => {
    setTab(key);
    const marker = markers.find((each) => each.key === key);
    if (!marker) return;
    const x = marker.x + slide.x;
    const y = marker.y + slide.y;
    if (x < 20 || y < 44 || x > size.width - 20 || y > size.height - 20)
      fly({ ...camera, x: middleX + marker.x / world, y: middleY + marker.y / world });
  };
  const focusRef = useRef(focusKey);
  focusRef.current = focusKey;
  const onFocusMarker = useCallback((key: string) => focusRef.current(key), []);

  const toPixels = useCallback(
    (at: LngLat) => {
      const spot = toWorld(at);
      return {
        x: size.width / 2 + (nearX(spot.x, camera.x) - camera.x) * world,
        y: size.height / 2 + (spot.y - camera.y) * world,
      };
    },
    [camera, size, world],
  );
  const fromClient = useCallback(
    (x: number, y: number): LngLat => {
      const area = box.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
      return toLngLat(
        camera.x + (x - area.left - size.width / 2) / world,
        camera.y + (y - area.top - size.height / 2) / world,
      );
    },
    [camera, size, world],
  );

  const keep = (spot: LngLat) => {
    const { x, y } = toPixels(spot);
    const edge = { x: Math.min(90, size.width / 4), y: Math.min(70, size.height / 4) };
    if (moving || size.width === 0) return;
    if (x < edge.x || y < edge.y || x > size.width - edge.x || y > size.height - edge.y) show(spot);
  };
  const doing = useRef({ show, zoomBy, keep });
  doing.current = { show, zoomBy, keep };
  useImperativeHandle(
    ref,
    () => ({
      show: (spots, options) => doing.current.show(spots, options),
      zoomBy: (by) => doing.current.zoomBy(by),
      keep: (spot) => doing.current.keep(spot),
    }),
    [],
  );

  // A place that is chosen somewhere else, such as in a list, comes into view.
  const chosen = places.find((place) => place.id === selected);
  const seenId = useRef(selected);
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when another place is chosen
  useEffect(() => {
    if (seenId.current === selected) return;
    seenId.current = selected;
    if (!chosen || size.width === 0) return;
    const at = toPixels(chosen.at);
    const edge = size.width < 560 ? size.height * 0.5 : size.height - 40;
    if (at.x < 40 || at.x > size.width - 60 || at.y < 50 || at.y > edge) {
      const spot = toWorld(chosen.at);
      fly({
        x: spot.x,
        y: spot.y + (size.width < 560 ? size.height * 0.2 : 0) / world,
        zoom: camera.zoom,
      });
    }
  }, [selected]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey)
      return;
    const way = { ArrowRight: [-1, 0], ArrowLeft: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[
      event.key
    ];
    if (way) nudge((way[0] ?? 0) * 80, (way[1] ?? 0) * 80);
    else if (event.key === "+" || event.key === "=") zoomBy(0.5);
    else if (event.key === "-" || event.key === "_") zoomBy(-0.5);
    else if (event.key === "0") {
      const fit = fitTo(everything(), size, most);
      if (fit) fly(fit);
    } else if ((event.key === "Enter" || event.key === " ") && onPress)
      onPress(toLngLat(camera.x, camera.y));
    else return;
    event.preventDefault();
  };

  const context: MapContext = {
    toPixels,
    fromClient,
    zoom: camera.zoom,
    bounds,
    width: size.width,
    height: size.height,
    show,
  };
  const members = opened && places.filter((place) => opened.includes(place.id));
  const firstTab = markers.some((marker) => marker.key === tab) ? tab : (markers[0]?.key ?? null);
  const at = chosen && toPixels(chosen.at);
  const groupAt = members?.[0] && toPixels(members[0].at);
  const least = leastZoom(size, within);
  const has = places.length + routes.length + areas.length > 0;
  return (
    <section
      aria-label={label}
      className={cn(
        "relative isolate overflow-hidden rounded-map border border-map-border bg-map-water",
        className,
      )}
      style={{ height }}
    >
      <p id={helpId} className="sr-only">
        {words.help}
        {onPress && ` ${words.helpEnter}`}
      </p>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields */}
      <div
        ref={box}
        role="group"
        aria-label={words.map}
        aria-describedby={helpId}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the map itself moves with the arrow keys
        tabIndex={0}
        data-map-box=""
        data-free={gestures === "free" ? "" : undefined}
        onKeyDown={onKeyDown}
        onDoubleClick={(event) => {
          if ((event.target as HTMLElement).closest("[data-map-still]")) return;
          const spot = toWorld(fromClient(event.clientX, event.clientY));
          const x = nearX(spot.x, camera.x);
          fly({
            x: x + (camera.x - x) / 2,
            y: spot.y + (camera.y - spot.y) / 2,
            zoom: camera.zoom + 1,
          });
        }}
        onClick={(event) => {
          if (
            (event.target as HTMLElement).closest("[data-map-still]") ||
            event.currentTarget.hasAttribute("data-moving")
          )
            return;
          onPress?.(fromClient(event.clientX, event.clientY));
          if (selected) select(null);
          setOpened(null);
        }}
        className={cn(
          onPress ? "cursor-crosshair" : "cursor-grab",
          "absolute inset-0 select-none outline-none data-moving:cursor-grabbing focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:z-50 focus-visible:after:rounded-map focus-visible:after:border-2 focus-visible:after:border-map-ring focus-visible:after:content-[''] focus-visible:after:pointer-events-none",
          gestures === "free" ? "touch-none" : "touch-pan-y",
        )}
      >
        {size.width > 0 && (
          <>
            {plain && <PlainBase camera={camera} size={size} land={land} />}
            {wanted === "streets" && streets !== "failed" && (
              <StreetBase
                key={attempt}
                source={settings.source}
                hide={hide ?? settings.hide}
                language={language ?? settings.language}
                camera={camera}
                size={size}
                onReady={() => setStreets("ready")}
                onFail={() => setStreets("failed")}
              />
            )}
            <MapShapes camera={camera} size={size} routes={routes} areas={areas} />
            {plain && names.length > 0 && (
              <Names
                names={names}
                zoom={camera.zoom}
                toPixels={toPixels}
                size={size}
                markers={markers}
                named={named}
                slide={slide}
              />
            )}
            {areas.map((area) => {
              const spots = area.border ?? circleSpots(area.around);
              const points = spots.map(toPixels);
              const x =
                (Math.min(...points.map((p) => p.x)) + Math.max(...points.map((p) => p.x))) / 2;
              const top = Math.min(...points.map((p) => p.y));
              const wide =
                Math.max(...points.map((p) => p.x)) - Math.min(...points.map((p) => p.x));
              if (wide < area.label.length * 6 || x < -100 || x > size.width + 100) return null;
              return (
                <span
                  key={area.id}
                  aria-hidden
                  className="pointer-events-none absolute top-0 left-0 rounded-[3px] border border-map-control-border bg-map-tip px-1.5 type-label-01 whitespace-nowrap text-map-tip-title"
                  style={{
                    translate: `calc(${x.toFixed(1)}px - 50%) calc(${top.toFixed(1)}px - 50%)`,
                  }}
                >
                  {area.label}
                </span>
              );
            })}
            {children?.(context)}
            <ul
              aria-label={words.places}
              className="absolute top-0 left-0 m-0 list-none p-0"
              style={{ translate: `${slide.x.toFixed(2)}px ${slide.y.toFixed(2)}px` }}
            >
              {markers.map((marker) => {
                const [place] = marker.places;
                if (!place) return null;
                if (marker.places.length > 1) {
                  const tones = marker.places.map((each) => each.tone);
                  const danger = tones.filter((tone) => tone === "danger").length;
                  const warning = tones.filter((tone) => tone === "warning").length;
                  const lit = marker.places.some((each) => each.id === highlighted);
                  return (
                    <GroupMarker
                      key={marker.key}
                      id={marker.key}
                      count={marker.places.length}
                      tone={danger > 0 ? "danger" : warning > 0 ? "warning" : undefined}
                      lit={lit}
                      x={marker.x}
                      y={marker.y}
                      tabStop={marker.key === firstTab}
                      spoken={[
                        words.closeTogether(
                          marker.places.length,
                          marker.places
                            .slice(0, 6)
                            .map((each) => each.title)
                            .join(", "),
                          marker.places.length > 6,
                        ),
                        danger + warning > 0 && words.needAttention(danger + warning),
                      ]
                        .filter(Boolean)
                        .join(". ")}
                      onOpen={onOpenGroup}
                      onFocus={onFocusMarker}
                      onKeyDown={onMarkerKey}
                    />
                  );
                }
                const wide = place.title.length * 6.8;
                const x = marker.x + slide.x;
                // Where the edge would cut its name, the name goes to the other side.
                const left = x + 30 + wide > size.width && x - 30 - wide > 0;
                const hidden =
                  left &&
                  markers.some(
                    (other) =>
                      other !== marker &&
                      other.x < marker.x &&
                      other.x > marker.x - wide - 40 &&
                      Math.abs(other.y - marker.y) < 32,
                  );
                return (
                  <Marker
                    key={marker.key}
                    place={place}
                    x={marker.x}
                    y={marker.y}
                    old={ageOf(place)}
                    named={place.id === selected ? !card : named.has(marker.key) && !hidden}
                    left={left}
                    selected={place.id === selected}
                    lit={place.id === highlighted}
                    tabStop={marker.key === firstTab}
                    spoken={spokenOf(place)}
                    onOpen={onPick}
                    onOver={onHighlight}
                    onFocus={onFocusMarker}
                    onKeyDown={onMarkerKey}
                  />
                );
              })}
            </ul>
            {card && chosen && at && (
              <MapCard
                key={chosen.id}
                title={chosen.title}
                note={chosen.note}
                status={
                  <>
                    {chosen.status && (
                      <StatusIndicator status={STATUS[chosen.tone ?? "default"]} className="mt-1">
                        {chosen.status}
                      </StatusIndicator>
                    )}
                    {chosen.seen !== undefined && (
                      <span className="mt-1 type-label-01 text-map-tip-text">
                        {words.positionFrom(formatAgo(readDate(chosen.seen), now, locale))}
                      </span>
                    )}
                  </>
                }
                x={at.x}
                y={at.y}
                size={size}
                onClose={close}
                focus={byHand}
              >
                {renderDetails?.(chosen)}
              </MapCard>
            )}
            {members && groupAt && (
              <MapCard
                title={words.placesHere(members.length)}
                x={groupAt.x}
                y={groupAt.y}
                size={size}
                onClose={() => {
                  setOpened(null);
                }}
                focus
              >
                <GroupList
                  places={members}
                  note={(place) => place.status ?? place.note ?? ""}
                  onPick={pick}
                />
              </MapCard>
            )}
          </>
        )}
        {onPress && (
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 hidden size-5 -translate-1/2 in-focus-visible:block"
          >
            <span className="absolute top-1/2 h-0.5 w-full -translate-y-1/2 bg-map-scale" />
            <span className="absolute left-1/2 h-full w-0.5 -translate-x-1/2 bg-map-scale" />
          </span>
        )}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-12 z-40 mx-auto w-max max-w-[80%] rounded-tooltip bg-tooltip-background px-3 py-1.5 text-center type-body-01 text-tooltip-text transition-opacity duration-moderate-01",
            notice ? "opacity-100" : "opacity-0",
          )}
        >
          {notice || " "}
        </span>
      </div>
      {routes.length + areas.length > 0 && (
        <ul aria-label={words.routesAndAreas} className="sr-only">
          {[...routes, ...areas].map((each) => each.label && <li key={each.id}>{each.label}</li>)}
        </ul>
      )}
      <MapControls
        onZoom={(by) => fly({ ...camera, zoom: camera.zoom + by })}
        onFit={
          has
            ? () => {
                const fit = fitTo(everything(), size, most);
                if (fit) fly(fit);
              }
            : undefined
        }
        onNudge={(x, y) => fly({ ...camera, x: camera.x - x / world, y: camera.y - y / world })}
        closest={!moving && camera.zoom >= most - 0.01}
        furthest={!moving && camera.zoom <= least + 0.01}
      />
      {size.width > 0 && (
        <div className="pointer-events-none absolute start-3 bottom-2.5 z-[8] flex items-end gap-4">
          <ScaleBar
            zoom={Math.round(camera.zoom * 20) / 20}
            lat={Math.round(bounds[1] + bounds[3]) / 2}
            miles={units === "imperial"}
          />
        </div>
      )}
      {wanted === "streets" && streets === "ready" && (
        <p className="absolute end-0 bottom-0 z-[8] flex max-w-[70%] flex-wrap justify-end gap-x-2 rounded-tl-[4px] bg-map-control px-2 py-0.5 type-legal-01 text-map-tip-text">
          {settings.source.credit.map((each) => (
            <a
              key={each.href}
              href={each.href}
              target="_blank"
              rel="noreferrer"
              className="text-inherit underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-map-ring"
            >
              {each.text}
            </a>
          ))}
        </p>
      )}
      {wanted === "streets" && streets === "failed" && (
        <div
          role="status"
          className="absolute end-2 bottom-2 z-40 flex max-w-[calc(100%-9rem)] animate-enter items-center gap-2 rounded-control border border-map-control-border bg-map-control py-1 ps-3 pe-1 shadow-raised"
        >
          <span className="type-body-01 text-map-tip-title">{words.noStreets}</span>
          <Button
            variant="ghost"
            size="sm"
            startIcon={<Icon icon={ArrowClockwise} />}
            onClick={() => {
              setAttempt(attempt + 1);
              setStreets("loading");
            }}
          >
            {words.tryAgain}
          </Button>
        </div>
      )}
    </section>
  );
}

const KINDS = {
  town: "type-label-01 text-map-label",
  spot: "type-label-01 text-map-label",
  region: "type-label-01 font-medium text-map-label tracking-[0.04em]",
  water: "type-label-01 text-map-label italic tracking-[0.08em]",
};

function Names({
  names,
  zoom,
  toPixels,
  size,
  markers,
  named,
  slide,
}: {
  names: readonly MapName[];
  zoom: number;
  toPixels: MapContext["toPixels"];
  size: Size;
  markers: readonly PlacedMarker<MapPlace>[];
  named: ReadonlySet<string>;
  slide: { x: number; y: number };
}): ReactElement {
  // A town whose name lies under a marker, or under the name of one, is left out.
  const covered = (left: number, right: number, y: number) =>
    markers.some((marker) => {
      const mx = marker.x + slide.x;
      const my = marker.y + slide.y;
      const wide = named.has(marker.key) ? 28 + (marker.places[0]?.title.length ?? 0) * 6.8 : 26;
      return left < mx + wide && right > mx - 24 && y - 7 < my + 5 && y + 7 > my - 36;
    });
  // Names do not cover each other either. The first in the list wins.
  const taken: { left: number; right: number; y: number }[] = [];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {names.map((name) => {
        if (zoom < (name.from ?? 0)) return null;
        const { x, y } = toPixels(name.at);
        if (x < -120 || y < -20 || x > size.width + 120 || y > size.height + 20) return null;
        const town = !name.kind || name.kind === "town" || name.kind === "spot";
        const wide = name.text.length * 6.6;
        const left = town ? x : x - wide / 2;
        const right = town ? x + wide + 8 : x + wide / 2;
        if (covered(left, right, y)) return null;
        if (
          taken.some((each) => left < each.right && right > each.left && Math.abs(y - each.y) < 14)
        )
          return null;
        taken.push({ left, right, y });
        return (
          <span
            key={name.text}
            className={cn(
              "absolute top-0 left-0 flex items-center gap-1 whitespace-nowrap",
              "[text-shadow:0_0_2px_var(--name-halo),0_0_3px_var(--name-halo),0_0_3px_var(--name-halo)]",
              name.kind === "water"
                ? "[--name-halo:var(--vera-map-water)]"
                : "[--name-halo:var(--vera-map-land)]",
              KINDS[name.kind ?? "town"],
            )}
            style={{
              translate: town
                ? `${x.toFixed(1)}px calc(${y.toFixed(1)}px - 50%)`
                : `calc(${x.toFixed(1)}px - 50%) calc(${y.toFixed(1)}px - 50%)`,
            }}
          >
            {name.kind === "spot" ? (
              <span className="w-1.5" />
            ) : (
              town && <span className="-ms-0.5 size-1 rounded-full bg-map-label" />
            )}
            {name.text}
          </span>
        );
      })}
    </div>
  );
}
