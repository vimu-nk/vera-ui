import { CaretDown, MapPin, Octagon, Triangle } from "@phosphor-icons/react";
import {
  Button,
  Checkbox,
  EmptyState,
  Icon,
  LiveValue,
  SearchInput,
  useFormat,
} from "@vera-ui/react";
import {
  cn,
  folding,
  formatAgo,
  readDate,
  useLeaving,
  useNow,
  useWidth,
  useWords,
  withNode,
} from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { type Bounds, inBounds } from "./camera";
import { type MapHandle, MapView, type MapViewProps } from "./map-view";
import type { MapPlace, MapTone } from "./types";
import { mapWithListWords, mapWords } from "./words";

export interface MapWithListProps<Place extends MapPlace = MapPlace>
  extends Omit<
    MapViewProps<Place>,
    "card" | "kinds" | "highlighted" | "onHighlight" | "className" | "ref"
  > {
  /** What is on the map and in the list, in the order of the list. */
  places: readonly Place[];
  /** What the places are called, for the count and the search: "Sites". @default "Places" */
  noun?: string;
  /** More words that the search finds, such as the name of a driver. */
  searchText?: (place: Place) => string;
  /** At the end of a row: a number, a Lozenge. */
  renderEnd?: (place: Place) => ReactNode;
  /** Beside the search, such as a filter. */
  actions?: ReactNode;
  className?: string;
}

const BADGE: Partial<Record<MapTone, string>> = {
  warning: "text-map-marker-warning",
  danger: "text-map-marker-danger",
};
const NONE: readonly never[] = [];

/**
 * A map and a list of the same places. What people point at or choose in one shows in the other.
 * Everything on the map is also in the list, so nobody needs the map to find something.
 */
export function MapWithList<Place extends MapPlace = MapPlace>({
  label,
  places,
  noun: givenNoun,
  searchText,
  renderEnd,
  renderDetails,
  actions,
  selected: selectedProp,
  defaultSelected = null,
  onSelect,
  onMove,
  staleAfter = 10,
  height = 560,
  routes = NONE,
  areas = NONE,
  className,
  ...map
}: MapWithListProps<Place>): ReactElement {
  const words = useWords("mapWithList", mapWithListWords);
  const shared = useWords("map", mapWords);
  const noun = givenNoun ?? words.noun;
  const { locale } = useFormat();
  const now = useNow();
  const [frame, width] = useWidth<HTMLElement>();
  const handle = useRef<MapHandle>(null);
  const list = useRef<HTMLUListElement>(null);
  const [own, setOwn] = useState(defaultSelected);
  const selected = selectedProp === undefined ? own : selectedProp;
  const [over, setOver] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [onlySeen, setOnlySeen] = useState(false);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const narrow = width > 0 && width < 680;

  const found = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return places;
    return places.filter((place) => {
      const text =
        `${place.title} ${place.note ?? ""} ${place.status ?? ""} ${searchText?.(place) ?? ""}`.toLowerCase();
      return terms.every((word) => text.includes(word));
    });
  }, [places, query, searchText]);
  const shown = useMemo(
    () =>
      onlySeen && bounds
        ? found.filter((place) => place.id === selected || inBounds(place.at, bounds))
        : found,
    [found, onlySeen, bounds, selected],
  );
  const rows = useLeaving(shown);

  const select = (id: string | null) => {
    setOwn(id);
    onSelect?.(id);
  };
  // A place that is chosen on the map comes into view in the list, without moving the page.
  useEffect(() => {
    const row =
      selected === null
        ? null
        : list.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(selected)}"]`);
    const box = list.current;
    if (!row || !box) return;
    const wait = setTimeout(() => {
      const top = row.offsetTop;
      if (top < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight)
        box.scrollTo({
          top: Math.max(0, top - 8),
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        });
    }, 260);
    return () => clearTimeout(wait);
  }, [selected]);

  return (
    <section
      ref={frame}
      aria-label={label}
      className={cn(
        "flex overflow-hidden rounded-map border border-map-border bg-layer-01",
        narrow ? "flex-col" : "flex-row",
        className,
      )}
      style={{ height: narrow ? undefined : height }}
    >
      <div
        className={cn(
          "flex min-h-0 flex-col",
          narrow ? "order-2 max-h-[26rem]" : "w-80 shrink-0 border-map-border border-e",
        )}
      >
        <div className="flex flex-col gap-2 border-map-border border-b p-3">
          <div className="flex items-center gap-2">
            <SearchInput
              aria-label={words.search(noun)}
              placeholder={words.search(noun)}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {actions}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <Checkbox
              checked={onlySeen}
              onCheckedChange={(on) => setOnlySeen(on === true)}
              label={words.onlyShown}
            />
            <span className="type-label-01 text-map-tip-text tabular-nums">
              {withNode(
                (slot) => words.shownOf(slot, places.length),
                <LiveValue value={shown.length} />,
              )}
            </span>
          </div>
        </div>
        {rows.length === 0 ? (
          <EmptyState
            kind="no-results"
            size="sm"
            title={words.noneHere(noun)}
            actions={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setQuery("");
                  setOnlySeen(false);
                }}
              >
                {words.showAll(noun)}
              </Button>
            }
          >
            {query ? words.noMatch : words.moveTheMap}
          </EmptyState>
        ) : (
          <ul
            ref={list}
            aria-label={noun}
            className="relative m-0 min-h-0 grow list-none overflow-y-auto overscroll-contain p-0"
          >
            {rows.map(({ item: place, leaving }) => {
              const open = place.id === selected;
              const tone = place.tone ?? "default";
              const Badge = tone === "danger" ? Octagon : Triangle;
              const seen = place.seen === undefined ? null : readDate(place.seen);
              const old = seen !== null && now - Number(seen) > staleAfter * 60_000;
              const details = open ? renderDetails?.(place) : null;
              return (
                <li
                  key={place.id}
                  data-row={place.id}
                  aria-hidden={leaving || undefined}
                  className={cn(
                    folding(leaving),
                    rows.length > 80 &&
                      "[contain-intrinsic-size:auto_3.5rem] [content-visibility:auto]",
                  )}
                >
                  <div className="min-h-0 overflow-hidden border-map-border border-b">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => {
                        select(open ? null : place.id);
                      }}
                      onPointerEnter={() => setOver(place.id)}
                      onPointerLeave={() => setOver(null)}
                      onFocus={() => setOver(place.id)}
                      onBlur={() => setOver(null)}
                      className={cn(
                        "flex w-full cursor-pointer items-start gap-2.5 bg-transparent px-3 py-2.5 text-start outline-none transition-colors duration-fast-01 hover:bg-layer-01-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-map-ring",
                        (open || over === place.id) && "bg-layer-01-hover",
                        open && "bg-layer-01-selected hover:bg-layer-01-selected",
                      )}
                    >
                      <Icon
                        icon={place.icon ?? MapPin}
                        size="sm"
                        weight="fill"
                        className={cn(
                          "h-lh shrink-0 type-body-01",
                          old
                            ? "text-map-marker-old"
                            : tone === "default"
                              ? "text-map-marker"
                              : "text-map-marker-neutral",
                        )}
                      />
                      <span className="flex min-w-0 grow flex-col gap-0.5">
                        <span className="type-body-01 font-medium text-map-tip-title">
                          {place.title}
                        </span>
                        {place.note && (
                          <span className="type-label-01 text-map-tip-text">{place.note}</span>
                        )}
                        {place.status && (
                          <span className="flex items-center gap-1 type-label-01 text-map-tip-title">
                            {BADGE[tone] && (
                              <Icon
                                icon={Badge}
                                size="sm"
                                weight="fill"
                                className={cn("size-3", BADGE[tone])}
                              />
                            )}
                            {place.status}
                          </span>
                        )}
                        {seen && (
                          <span className={cn("type-label-01 text-map-tip-text", old && "italic")}>
                            {shared.positionFrom(formatAgo(seen, now, locale))}
                          </span>
                        )}
                      </span>
                      {renderEnd && (
                        <span className="shrink-0 type-body-01 text-map-tip-title tabular-nums">
                          {renderEnd(place)}
                        </span>
                      )}
                      {renderDetails && (
                        <Icon
                          icon={CaretDown}
                          size="sm"
                          className={cn(
                            "h-lh shrink-0 type-body-01 text-map-tip-text transition-[rotate] duration-fast-02",
                            open && "rotate-180",
                          )}
                        />
                      )}
                    </button>
                    {renderDetails && (
                      <div className={folding(!open)} inert={!open}>
                        <div className="min-h-0 overflow-hidden">
                          {details && <div className="px-3 pt-1 pb-3">{details}</div>}
                        </div>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className={cn("min-w-0 grow", narrow && "order-1 shrink-0 border-map-border border-b")}>
        {width > 0 && (
          <MapView
            {...map}
            ref={handle}
            label={shared.onTheMap(label)}
            places={found}
            routes={routes}
            areas={areas}
            staleAfter={staleAfter}
            card={false}
            renderDetails={renderDetails}
            selected={selected}
            onSelect={select}
            highlighted={over}
            onHighlight={setOver}
            onMove={(next, zoom) => {
              setBounds(next);
              onMove?.(next, zoom);
            }}
            height={narrow ? 280 : "100%"}
            className="rounded-none border-0"
          />
        )}
      </div>
    </section>
  );
}
