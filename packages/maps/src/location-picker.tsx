import { Crosshair, MapPin, X } from "@phosphor-icons/react";
import { announce, Button, Combobox, Icon, type SelectOption } from "@vera-ui/react";
import { cn, hint, useWords } from "@vera-ui/react/kit";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  useEffect,
  useRef,
  useState,
} from "react";
import type { LngLat } from "./camera";
import { type MapHandle, type MapName, MapView } from "./map-view";
import { type MapBase, useMapSettings } from "./settings";
import type { MapArea, MapContext, MapPlace } from "./types";
import { locationPickerWords } from "./words";

export interface PickedLocation {
  /** Longitude, then latitude. */
  at: LngLat;
  /** The address or name, when there is one. */
  address?: string;
}

export interface LocationMatch extends PickedLocation {
  id: string;
  /** The first line, as it goes into the box. */
  address: string;
  /** A second line: the town or the ZIP code. */
  note?: string;
}

export interface LocationPickerProps {
  /** Names the map and the search, in Title Case: "Delivery Address". */
  label: string;
  value?: PickedLocation | null;
  defaultValue?: PickedLocation | null;
  onValueChange?: (value: PickedLocation | null) => void;
  /** Finds addresses while people type. Vera brings no address book, so this is the app's own. */
  onSearch?: (query: string, signal: AbortSignal) => Promise<readonly LocationMatch[]>;
  /** Finds the address of a spot after the pin was moved. */
  onDescribe?: (at: LngLat, signal: AbortSignal) => Promise<string | null>;
  /** Shows a button that puts the pin where the person is. The browser asks them first. */
  useMyLocation?: boolean;
  /** Where the map starts while nothing is chosen. */
  center?: LngLat;
  /** How close the map starts: 5 is a country, 10 a city. */
  zoom?: number;
  /** Other places, for orientation. */
  places?: readonly MapPlace[];
  /** Zones on the map, such as where you deliver. */
  areas?: readonly MapArea[];
  /** Town names for the plain map. */
  names?: readonly MapName[];
  /** More exact coast lines for the plain map. */
  land?: readonly (readonly (readonly LngLat[])[])[];
  /** Vera's plain world, or streets. */
  base?: MapBase;
  /** Sends the spot with a form, as "51.5074,-0.1278". */
  name?: string;
  disabled?: boolean;
  placeholder?: string;
  /** Height of the map in pixels. @default 300 */
  height?: number;
  className?: string;
}

const inDegrees = ([lng, lat]: LngLat, words: typeof locationPickerWords) =>
  `${Math.abs(lat).toFixed(4)}° ${lat < 0 ? words.south : words.north}, ${Math.abs(lng).toFixed(4)}° ${lng < 0 ? words.west : words.east}`;

/**
 * Chooses a spot by its address, with a press on the map or by moving the pin. The pin also moves
 * with the arrow keys, and the search does it all without the map.
 */
export function LocationPicker({
  label,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  onSearch,
  onDescribe,
  useMyLocation = false,
  center,
  zoom,
  places,
  areas,
  names,
  land,
  base,
  name,
  disabled = false,
  placeholder,
  height = 300,
  className,
}: LocationPickerProps): ReactElement {
  const words = useWords("locationPicker", locationPickerWords);
  const write = (at: LngLat) => inDegrees(at, words);
  const [own, setOwn] = useState(defaultValue);
  const value = valueProp === undefined ? own : valueProp;
  const map = useRef<MapHandle>(null);
  const [matches, setMatches] = useState<readonly LocationMatch[]>([]);
  const [query, setQuery] = useState("");
  const [state, setState] = useState<"idle" | "searching" | "failed">("idle");
  const [looking, setLooking] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const asked = useRef<AbortController>(undefined);
  useEffect(() => () => asked.current?.abort(), []);

  const settings = useMapSettings();
  // The plain map has no streets, so it stays where towns can be seen.
  const close = (base ?? settings.base) === "plain" ? 8 : 15;

  const change = (next: PickedLocation | null) => {
    setOwn(next);
    onValueChange?.(next);
  };

  // Waits until people stop typing, and drops answers to an older question.
  useEffect(() => {
    if (!onSearch || query.trim().length < 2 || query === value?.address) return;
    const stop = new AbortController();
    setState("searching");
    const wait = setTimeout(() => {
      onSearch(query.trim(), stop.signal).then(
        (found) => {
          if (stop.signal.aborted) return;
          setMatches(found);
          setState("idle");
        },
        () => {
          if (!stop.signal.aborted) setState("failed");
        },
      );
    }, 250);
    return () => {
      stop.abort();
      clearTimeout(wait);
    };
  }, [query, onSearch, value?.address]);

  /** The pin was put somewhere by hand. */
  const place = (at: LngLat) => {
    if (disabled) return;
    setProblem(null);
    asked.current?.abort();
    change({ at });
    if (!onDescribe) {
      announce(words.pinAt(write(at)));
      return;
    }
    const stop = new AbortController();
    asked.current = stop;
    setLooking(true);
    onDescribe(at, stop.signal)
      .catch(() => null)
      .then((address) => {
        if (stop.signal.aborted) return;
        setLooking(false);
        if (address) change({ at, address });
        announce(words.pinAt(address || write(at)));
      });
  };

  const locate = () => {
    setProblem(null);
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => {
        const at: LngLat = [coords.longitude, coords.latitude];
        place(at);
        map.current?.show(at, { zoom: close });
      },
      () => setProblem(words.noLocation),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const current: SelectOption[] = value?.address ? [{ value: "now", label: value.address }] : [];
  const options = matches.map(
    (match): SelectOption => ({
      value: match.id,
      label: match.address,
      description: match.note,
      icon: MapPin,
    }),
  );
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {onSearch && (
        <Combobox
          aria-label={label}
          items={[...current, ...options.filter((option) => option.label !== value?.address)]}
          value={value?.address ? "now" : null}
          filter={null}
          loading={state === "searching"}
          emptyText={
            state === "failed"
              ? words.searchFailed
              : query.trim().length < 2
                ? words.typeMore
                : words.noMatch
          }
          placeholder={placeholder ?? words.placeholder}
          disabled={disabled}
          onInputValueChange={setQuery}
          onValueChange={(id) => {
            if (id === null) return change(null);
            const match = matches.find((each) => each.id === id);
            if (!match) return;
            setProblem(null);
            setLooking(false);
            asked.current?.abort();
            change({ at: match.at, address: match.address });
            map.current?.show(match.at, { zoom: close });
          }}
        />
      )}
      <MapView
        ref={map}
        label={label}
        height={height}
        places={places}
        areas={areas}
        names={names}
        land={land}
        base={base}
        card={false}
        center={value?.at ?? center}
        zoom={zoom}
        onPress={disabled ? undefined : place}
      >
        {(context) =>
          value && (
            <Pin
              context={context}
              at={value.at}
              place={value.address ?? write(value.at)}
              disabled={disabled}
              onPlace={place}
            />
          )
        }
      </MapView>
      <div className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
        <p className="min-w-0 grow type-body-01 text-map-tip-title">
          {problem ??
            (value ? (
              <>
                {(looking || value.address) && (
                  <span className={cn(looking && "text-map-tip-text")}>
                    {looking ? words.looking : value.address}{" "}
                  </span>
                )}
                <span className="whitespace-nowrap text-map-tip-text tabular-nums">
                  {write(value.at)}
                </span>
              </>
            ) : (
              <span className="text-map-tip-text">{words.start}</span>
            ))}
        </p>
        {useMyLocation && (
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled}
            startIcon={<Icon icon={Crosshair} />}
            onClick={locate}
          >
            {words.useMyLocation}
          </Button>
        )}
        {value && !disabled && (
          <Button
            variant="ghost"
            size="sm"
            startIcon={<Icon icon={X} />}
            onClick={() => change(null)}
          >
            {words.removePin}
          </Button>
        )}
      </div>
      {name && (
        <input type="hidden" name={name} value={value ? `${value.at[1]},${value.at[0]}` : ""} />
      )}
    </div>
  );
}

/** Lifts off the map while it is held, with a cross on the exact spot. */
function Pin({
  context,
  at,
  place,
  disabled,
  onPlace,
}: {
  context: MapContext;
  at: LngLat;
  place: string;
  disabled: boolean;
  onPlace: (at: LngLat) => void;
}): ReactElement {
  const words = useWords("locationPicker", locationPickerWords);
  const [held, setHeld] = useState<{ x: number; y: number } | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const spot = context.toPixels(at);
  const x = held?.x ?? spot.x;
  const y = held?.y ?? spot.y;
  const drop = (event: PointerEvent<HTMLButtonElement>, keep: boolean) => {
    if (!start.current) return;
    start.current = null;
    if (held && keep) {
      const box = event.currentTarget.closest("[data-map-box]")?.getBoundingClientRect();
      if (box) onPlace(context.fromClient(box.left + held.x, box.top + held.y));
    }
    setHeld(null);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const way = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[
      event.key
    ];
    if (event.key === "Escape" && held) {
      start.current = null;
      setHeld(null);
    }
    if (!way || disabled) return;
    event.preventDefault();
    const step = event.shiftKey ? 40 : 8;
    const box = (event.currentTarget as HTMLElement)
      .closest("[data-map-box]")
      ?.getBoundingClientRect();
    if (box)
      onPlace(
        context.fromClient(
          box.left + spot.x + (way[0] ?? 0) * step,
          box.top + spot.y + (way[1] ?? 0) * step,
        ),
      );
  };
  return (
    <div className="absolute top-0 left-0 z-40" style={{ translate: `${x}px ${y}px` }}>
      <span
        aria-hidden
        className={cn(
          "absolute -top-[5px] -left-[5px] size-[10px] transition-opacity duration-fast-01",
          held ? "opacity-100" : "opacity-0",
        )}
      >
        <span className="absolute top-1/2 h-0.5 w-full -translate-y-1/2 bg-map-scale" />
        <span className="absolute left-1/2 h-full w-0.5 -translate-x-1/2 bg-map-scale" />
      </span>
      <button
        type="button"
        data-map-still=""
        disabled={disabled}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          start.current = { x: event.clientX - spot.x, y: event.clientY - spot.y };
        }}
        onPointerMove={(event) => {
          if (!start.current) return;
          const next = { x: event.clientX - start.current.x, y: event.clientY - start.current.y };
          if (!held && Math.hypot(next.x - spot.x, next.y - spot.y) < 4) return;
          setHeld({
            x: Math.max(4, Math.min(context.width - 4, next.x)),
            y: Math.max(30, Math.min(context.height - 4, next.y)),
          });
        }}
        onPointerUp={(event) => drop(event, true)}
        onPointerCancel={(event) => drop(event, false)}
        onKeyDown={onKeyDown}
        className={cn(
          "group/pin absolute -left-4 bottom-0 flex h-11 w-8 cursor-grab touch-none flex-col items-center bg-transparent p-0 outline-none transition-[translate] duration-fast-02 ease-out active:cursor-grabbing disabled:cursor-not-allowed reduced-motion:transition-none",
          held && "-translate-y-2.5",
        )}
        {...hint(words.pinHint)}
      >
        <span className="sr-only">{`${words.pinAt(place)}. ${words.pinHelp}`}</span>
        <span
          aria-hidden
          className={cn(
            "flex size-8 animate-pop items-center justify-center rounded-[7px] border-2 border-map-marker-edge bg-map-marker text-map-marker-text shadow-raised group-focus-visible/pin:outline-2 group-focus-visible/pin:outline-offset-1 group-focus-visible/pin:outline-map-ring reduced-motion:animate-none",
            held && "shadow-overlay",
          )}
        >
          <Icon icon={MapPin} size="sm" weight="fill" />
        </span>
        <span aria-hidden className="h-3 w-1.5 border-map-marker-edge border-x bg-map-marker" />
      </button>
    </div>
  );
}
