import { ArrowCounterClockwise, Circle, Polygon } from "@phosphor-icons/react";
import {
  announce,
  Button,
  Field,
  Icon,
  type IconComponent,
  InlineMessage,
  TextInput,
  useFormat,
} from "@vera-ui/react";
import { cn, holdPointer, resolveLocale, useWords } from "@vera-ui/react/kit";
import {
  Fragment,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type Bounds,
  circleSpots,
  kmBetween,
  type LngLat,
  nearX,
  toLngLat,
  toWorld,
  worldSize,
} from "./camera";
import { PANEL } from "./controls";
import { type MapName, MapView } from "./map-view";
import type { MapBase } from "./settings";
import type { MapArea, MapContext, MapPlace } from "./types";
import { areaEditorWords, mapWords } from "./words";

/** An area that somebody drew: with a border of its own, or as a circle. */
export interface DrawnArea {
  label: string;
  border?: readonly LngLat[];
  around?: { at: LngLat; km: number };
}

export interface AreaEditorProps {
  /** Names the map, in Title Case: "Delivery Areas". */
  label: string;
  /** The area to change. Without it, people start with an empty map. */
  defaultValue?: DrawnArea;
  /** Called with the area when people press Save Area. The button waits for a promise. */
  onSave: (area: DrawnArea) => unknown;
  /** Places to draw around, such as a depot. */
  places?: readonly MapPlace[];
  /** Areas that exist already, so nobody draws over them by accident. */
  areas?: readonly MapArea[];
  /** Where the map starts when there is nothing on it. */
  center?: LngLat;
  /** How close the map starts: 5 is a country, 10 a city. */
  zoom?: number;
  /** Town names for the plain map. */
  names?: readonly MapName[];
  /** More exact coast lines for the plain map. */
  land?: readonly (readonly (readonly LngLat[])[])[];
  /** Vera's plain world, or streets. */
  base?: MapBase;
  /** Height of the map in pixels. @default 420 */
  height?: number;
  className?: string;
}

interface Draft {
  kind: "shape" | "circle";
  corners: readonly LngLat[];
  /** `turn` is where the handle on the edge stands, clockwise from north. */
  round: { at: LngLat; km: number; turn: number } | null;
}

const NONE: readonly never[] = [];
const RADIUS = 6371;
const KM_PER_DEGREE = 111.32;
/** The smallest circle, as a radius in kilometers. */
const LEAST = 0.05;
const RAD = Math.PI / 180;

interface Spot {
  x: number;
  y: number;
}

/** How much ground a border holds, on the round Earth. */
function groundIn(corners: readonly LngLat[]): number {
  const sum = corners.reduce((total, [lng, lat], i) => {
    const [next, nextLat] = corners[(i + 1) % corners.length] as LngLat;
    const across = ((((next - lng) % 360) + 540) % 360) - 180;
    return total + across * RAD * (2 + Math.sin(lat * RAD) + Math.sin(nextLat * RAD));
  }, 0);
  return Math.abs((sum * RADIUS * RADIUS) / 2);
}

/** The corners on a flat map, side by side also over the date line. */
function flat(corners: readonly LngLat[]): Spot[] {
  const first = toWorld(corners[0] ?? [0, 0]).x;
  return corners.map((corner) => {
    const at = toWorld(corner);
    return { x: nearX(at.x, first), y: at.y };
  });
}

/** Whether two sides of a border run through each other. */
function crosses(corners: readonly LngLat[]): boolean {
  const spots = flat(corners);
  const side = (i: number) => [spots[i], spots[(i + 1) % spots.length]] as const;
  const turn = (a: Spot, b: Spot, c: Spot) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  for (let i = 0; i < spots.length; i += 1)
    for (let j = i + 2; j < spots.length; j += 1) {
      // The last side meets the first one.
      if (i === 0 && j === spots.length - 1) continue;
      const [a, b] = side(i);
      const [c, d] = side(j);
      if (!a || !b || !c || !d) continue;
      if (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) return true;
    }
  return false;
}

/** A new corner goes into the side where it makes the smallest detour, so sides don't cross. */
function withCorner(corners: readonly LngLat[], corner: LngLat): LngLat[] {
  if (corners.length < 3) return [...corners, corner];
  const spots = flat([...corners, corner]);
  const at = spots.pop() as Spot;
  const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
  const detours = spots.map((spot, i) => {
    const next = spots[(i + 1) % spots.length] as Spot;
    return far(spot, at) + far(at, next) - far(spot, next);
  });
  return put(corners, detours.indexOf(Math.min(...detours)) + 1, 0, corner);
}

/** From the middle of a circle to a spot: how far, and in which direction. */
function reachTo(at: LngLat, spot: LngLat): { km: number; turn: number } {
  const across = (spot[0] - at[0]) * Math.cos(at[1] * RAD);
  return { km: Math.max(LEAST, kmBetween(at, spot)), turn: Math.atan2(across, spot[1] - at[1]) };
}
const edgeOf = ({ at: [lng, lat], km, turn }: NonNullable<Draft["round"]>): LngLat => {
  const up = km / KM_PER_DEGREE;
  return [lng + (up * Math.sin(turn)) / Math.cos(lat * RAD), lat + up * Math.cos(turn)];
};

/** The spot in the middle of a side, as it is drawn on the map. */
function halfway(a: LngLat, b: LngLat): LngLat {
  const [from, to] = flat([a, b]) as [Spot, Spot];
  return toLngLat((from.x + to.x) / 2, (from.y + to.y) / 2);
}

const startOf = (area?: DrawnArea): Draft => ({
  kind: area?.around ? "circle" : "shape",
  corners: area?.border ?? [],
  round: area?.around ? { ...area.around, turn: Math.PI / 2 } : null,
});

/** A list with `spots` from `index` on, in place of the `gone` that stood there. */
function put(list: readonly LngLat[], index: number, gone: number, ...spots: LngLat[]): LngLat[] {
  return [...list.slice(0, index), ...spots, ...list.slice(index + gone)];
}

/**
 * Draws an area on the map: a shape from corner to corner, or a circle. Corners move with the
 * mouse, a finger or the arrow keys, and every step can be undone.
 */
export function AreaEditor({
  label,
  defaultValue,
  onSave,
  places,
  areas = NONE,
  center,
  zoom,
  names,
  land,
  base,
  height = 420,
  className,
}: AreaEditorProps): ReactElement {
  const words = useWords("areaEditor", areaEditorWords);
  const shared = useWords("map", mapWords);
  const { units, locale } = useFormat();
  const [{ draft, past }, setWork] = useState<{ draft: Draft; past: readonly Draft[] }>(() => ({
    draft: startOf(defaultValue),
    past: [],
  }));
  const [name, setName] = useState(defaultValue?.label ?? "");
  const [asked, setAsked] = useState(false);
  const [saving, setSaving] = useState(false);
  const frame = useRef<HTMLElement>(null);
  const view = useRef<Bounds | null>(null);
  /** The side whose handle is being dragged. It stays, also when the side gets short. */
  const [pulled, setPulled] = useState<number | null>(null);
  const { kind, corners, round } = draft;

  /** `step` false goes on with the last change, such as the rest of a drag. */
  const change = (next: (draft: Draft) => Partial<Draft>, step = true) =>
    setWork((work) => ({
      draft: { ...work.draft, ...next(work.draft) },
      past: step ? [...work.past, work.draft] : work.past,
    }));
  const undo = () =>
    setWork((work) => ({ draft: work.past.at(-1) ?? work.draft, past: work.past.slice(0, -1) }));

  const ready = kind === "circle" ? round !== null : corners.length > 2;
  const crossed = useMemo(() => kind === "shape" && crosses(corners), [kind, corners]);
  const ground = kind === "circle" ? Math.PI * (round?.km ?? 0) ** 2 : groundIn(corners);
  const miles = units === "imperial";
  const amount = new Intl.NumberFormat(resolveLocale(locale), {
    maximumSignificantDigits: 3,
  }).format(miles ? ground / 2.58998811 : ground);
  const size = words.size(miles ? words.squareMiles(amount) : words.squareKilometers(amount));
  const start = kind === "circle" ? words.startCircle : words.startShape;
  const problem = crossed
    ? words.crosses
    : asked && !ready
      ? start
      : asked && !name.trim()
        ? words.noName
        : null;

  // With the arrow keys nobody has to see the size to hear it.
  const byKey = useRef(false);
  useEffect(() => {
    if (byKey.current) announce(size);
    byKey.current = false;
  }, [size]);

  const press = (at: LngLat) => {
    if (kind === "shape") return change((now) => ({ corners: withCorner(now.corners, at) }));
    if (round) return change(() => ({ round: { ...round, at } }));
    // A circle that fills a part of what people see now.
    const [west, south, east, north] = view.current ?? [0, 0, 1, 1];
    const lat = (south + north) / 2;
    const km = Math.max(LEAST, kmBetween([west, lat], [east, lat]) / 8);
    change(() => ({ round: { at, km, turn: Math.PI / 2 } }));
  };
  // What is drawn stays with the other tool: a shape becomes a circle of its size, and back.
  const choose = (next: Draft["kind"]) => {
    if (next === kind) return;
    if (next === "circle" && corners.length > 2) {
      const spots = flat(corners);
      const middle = (list: number[]) => (Math.min(...list) + Math.max(...list)) / 2;
      const at = toLngLat(middle(spots.map(({ x }) => x)), middle(spots.map(({ y }) => y)));
      const km = Math.max(LEAST, Math.sqrt(ground / Math.PI));
      change(() => ({ kind: next, round: { at, km, turn: Math.PI / 2 } }));
    } else if (next === "shape" && round) {
      const edge = circleSpots(round).filter((_, i) => i % 8 === 0);
      change(() => ({ kind: next, corners: edge }));
    } else change(() => ({ kind: next }));
  };

  const focusOn = (what: string) =>
    requestAnimationFrame(() =>
      frame.current?.querySelector<HTMLElement>(what)?.focus({ preventScroll: true }),
    );
  const add = (side: number, at: LngLat) => {
    change((now) => ({ corners: put(now.corners, side + 1, 0, at) }));
    focusOn(`[data-corner="${side + 1}"]`);
  };
  const remove = (index: number) => {
    change((now) => ({ corners: put(now.corners, index, 1) }));
    // The handle of the last corner is gone then, so the focus goes to the one before.
    focusOn(
      corners.length > 1
        ? `[data-corner="${Math.min(index, corners.length - 2)}"]`
        : "[data-map-box]",
    );
  };

  const save = async () => {
    setAsked(true);
    if (!name.trim() || !ready || crossed) return;
    setSaving(true);
    try {
      await onSave({
        label: name.trim(),
        ...(kind === "circle" && round
          ? { around: { at: round.at, km: round.km } }
          : { border: corners }),
      });
    } finally {
      setSaving(false);
    }
  };

  const drawn = useMemo((): MapArea[] => {
    if (kind === "circle") return round ? [{ id: "vera-drawn", label: "", around: round }] : [];
    return corners.length > 0 ? [{ id: "vera-drawn", label: "", border: corners }] : [];
  }, [kind, round, corners]);
  return (
    <section
      ref={frame}
      aria-label={label}
      className={cn("flex flex-col gap-3", className)}
      onKeyDown={(event) => {
        // In a field, the browser undoes the typing.
        const typing = (event.target as HTMLElement).tagName === "INPUT";
        if (typing || event.key !== "z" || event.shiftKey || !(event.ctrlKey || event.metaKey))
          return;
        event.preventDefault();
        undo();
      }}
    >
      <MapView
        label={shared.onTheMap(label)}
        height={height}
        places={places}
        areas={[...areas, ...drawn]}
        names={names}
        land={land}
        base={base}
        center={defaultValue ? undefined : center}
        zoom={defaultValue ? undefined : zoom}
        card={false}
        fullScreen={false}
        onMove={(bounds) => {
          view.current = bounds;
        }}
        onPress={press}
      >
        {(map) => (
          <>
            <fieldset
              data-map-still=""
              aria-label={words.tools}
              className={cn(
                PANEL,
                "absolute start-3 top-3 z-50 m-0 flex divide-x divide-map-control-border p-0",
              )}
            >
              <Tool
                icon={Polygon}
                label={words.shape}
                pressed={kind === "shape"}
                onPress={() => choose("shape")}
              />
              <Tool
                icon={Circle}
                label={words.circle}
                pressed={kind === "circle"}
                onPress={() => choose("circle")}
              />
              <Tool
                icon={ArrowCounterClockwise}
                label={words.undo}
                disabled={past.length === 0}
                onPress={undo}
              />
            </fieldset>
            {kind === "shape" &&
              corners.map((corner, i) => {
                const next = corners[(i + 1) % corners.length] as LngLat;
                const from = map.toPixels(corner);
                const to = map.toPixels(next);
                // Without room between two corners, there is no handle between them either.
                const roomy = corners.length > 2 && Math.hypot(to.x - from.x, to.y - from.y) > 64;
                return (
                  // biome-ignore lint/suspicious/noArrayIndexKey: a corner is its place in the list
                  <Fragment key={i}>
                    <Grip
                      map={map}
                      at={corner}
                      corner={i}
                      name={`${words.corner(i + 1, corners.length)}. ${words.cornerHelp}`}
                      onMove={(at, first) =>
                        change((now) => ({ corners: put(now.corners, i, 1, at) }), first)
                      }
                      onKey={() => {
                        byKey.current = true;
                      }}
                      onRemove={() => remove(i)}
                    />
                    {(roomy || pulled === i) && (
                      <Grip
                        map={map}
                        at={halfway(corner, next)}
                        small
                        name={words.addAfter(i + 1)}
                        onMove={(at, first) => {
                          if (first) setPulled(i);
                          const gone = first ? 0 : 1;
                          change((now) => ({ corners: put(now.corners, i + 1, gone, at) }), first);
                        }}
                        onDrop={() => setPulled(null)}
                        onPress={() => add(i, halfway(corner, next))}
                      />
                    )}
                  </Fragment>
                );
              })}
            {kind === "circle" && round && (
              <>
                <Grip
                  map={map}
                  at={round.at}
                  name={`${words.middle}. ${words.middleHelp}`}
                  onMove={(at, first) => change(() => ({ round: { ...round, at } }), first)}
                />
                <Grip
                  map={map}
                  at={edgeOf(round)}
                  name={`${words.edge}. ${words.edgeHelp}`}
                  onMove={(at, first) =>
                    change(() => ({ round: { ...round, ...reachTo(round.at, at) } }), first)
                  }
                  onKey={() => {
                    byKey.current = true;
                  }}
                />
              </>
            )}
          </>
        )}
      </MapView>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <Field
          label={words.name}
          invalid={asked && !name.trim() ? true : undefined}
          className="w-64 max-w-full"
        >
          <TextInput value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Button loading={saving} onClick={save}>
          {words.save}
        </Button>
        <div className="flex min-h-8 items-center">
          {problem ? (
            <InlineMessage state="error">{problem}</InlineMessage>
          ) : (
            <p className="type-body-01 text-map-tip-text tabular-nums">{ready ? size : start}</p>
          )}
        </div>
      </div>
    </section>
  );
}

function Tool({
  icon,
  label,
  pressed,
  disabled,
  onPress,
}: {
  icon: IconComponent;
  label: string;
  pressed?: boolean;
  disabled?: boolean;
  onPress: () => void;
}): ReactElement {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onPress}
      className={cn(
        "flex h-8 cursor-pointer items-center gap-1.5 bg-transparent px-2.5 type-body-compact-01 text-map-control-text outline-none transition-colors duration-fast-01 hover:bg-layer-01-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-map-ring disabled:cursor-not-allowed disabled:text-text-disabled disabled:hover:bg-transparent pointer-coarse:h-10",
        pressed && "bg-layer-01-selected text-text-selected hover:bg-layer-01-selected",
      )}
    >
      <Icon icon={icon} size="sm" />
      {label}
    </button>
  );
}

/** A handle on the border. The small ones stand between two corners and make a new one. */
function Grip({
  map,
  at,
  name,
  corner,
  small = false,
  onMove,
  onDrop,
  onKey,
  onPress,
  onRemove,
}: {
  map: MapContext;
  at: LngLat;
  /** Read out: which handle it is, and what the keys do. */
  name: string;
  corner?: number;
  small?: boolean;
  /** `first` begins a step that Undo takes back. */
  onMove: (at: LngLat, first: boolean) => void;
  onDrop?: () => void;
  onKey?: () => void;
  onPress?: () => void;
  onRemove?: () => void;
}): ReactElement {
  /** How far from its middle the handle was taken, and whether it moved since. */
  const held = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const { x, y } = map.toPixels(at);
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const from = held.current;
    if (!from) return;
    const to = { x: event.clientX - from.x, y: event.clientY - from.y };
    if (!from.moved) {
      const area = event.currentTarget.getBoundingClientRect();
      const far = Math.hypot(to.x - area.left - area.width / 2, to.y - area.top - area.height / 2);
      if (far < 4) return;
    }
    onMove(map.fromClient(to.x, to.y), !from.moved);
    from.moved = true;
    dragged.current = true;
  };
  const drop = () => {
    held.current = null;
    onDrop?.();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.key === "Delete" || event.key === "Backspace") && onRemove) {
      event.preventDefault();
      return onRemove();
    }
    const way = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[
      event.key
    ];
    // A handle between two corners is pressed instead, and the new corner moves.
    if (!way || small) return;
    event.preventDefault();
    const step = (event.shiftKey ? 40 : 8) / worldSize(map.zoom);
    const spot = toWorld(at);
    onKey?.();
    onMove(toLngLat(spot.x + (way[0] ?? 0) * step, spot.y + (way[1] ?? 0) * step), !event.repeat);
  };
  return (
    <button
      type="button"
      data-map-still=""
      data-corner={corner}
      aria-label={name}
      onPointerDown={(event) => {
        if (event.button !== 0 || !holdPointer(event.currentTarget, event.pointerId)) return;
        const area = event.currentTarget.getBoundingClientRect();
        dragged.current = false;
        held.current = {
          x: event.clientX - area.left - area.width / 2,
          y: event.clientY - area.top - area.height / 2,
          moved: false,
        };
      }}
      onPointerMove={onPointerMove}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={onKeyDown}
      onClick={() => {
        // The click that ends a drag does nothing.
        if (!dragged.current) onPress?.();
        dragged.current = false;
      }}
      className={cn(
        "group/grip absolute top-0 left-0 -mt-3.5 -ml-3.5 flex size-7 cursor-grab touch-none items-center justify-center bg-transparent p-0 outline-none active:cursor-grabbing pointer-coarse:-mt-5 pointer-coarse:-ml-5 pointer-coarse:size-10",
        small ? "z-[41]" : "z-[42]",
      )}
      style={{ translate: `${x.toFixed(1)}px ${y.toFixed(1)}px` }}
    >
      <span
        aria-hidden
        className={cn(
          "rounded-full border-map-area bg-map-land transition-[scale] duration-fast-02 group-hover/grip:scale-125 group-focus-visible/grip:outline-2 group-focus-visible/grip:outline-offset-2 group-focus-visible/grip:outline-map-ring",
          small ? "size-2 border-[1.5px] opacity-80" : "size-3 border-[2.5px]",
        )}
      />
    </button>
  );
}
