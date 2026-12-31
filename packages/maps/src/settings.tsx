import { createContext, type ReactElement, type ReactNode, useContext, useMemo } from "react";

/** What a map is drawn on: Vera's own plain world, or streets from a map service. */
export type MapBase = "plain" | "streets";

/**
 * What a street map can leave out. "places" are hospitals, schools, fuel, police, post, pharmacies,
 * libraries, town halls and museums. Without roads, their names and numbers are gone too.
 */
export type StreetDetail =
  | "roads"
  | "buildings"
  | "parks"
  | "railways"
  | "ferries"
  | "airports"
  | "places"
  | "names";

/** Where the streets come from. Any service with OpenMapTiles vector tiles fits. */
export interface StreetSource {
  /** The address of the tile list (TileJSON). */
  tiles: string;
  /**
   * Names are written in the font of your app. To use letters of the service instead, give their
   * address, with `{fontstack}` and `{range}`.
   */
  glyphs?: string;
  /** With `glyphs`: three fonts that the service has. */
  fonts?: { regular: string; bold: string; italic: string };
  /** Map services ask to be named on every map, so this always shows. */
  credit: readonly { text: string; href: string }[];
  /**
   * The address of `maplibre-gl/dist/maplibre-gl-worker.mjs` in your app. Bundlers move the
   * library, so it cannot find this file by itself. With Vite:
   * `import worker from "maplibre-gl/dist/maplibre-gl-worker.mjs?url"`.
   */
  worker?: string;
}

/** Free and without a key. It promises no uptime, so a busy app should name a service of its own. */
export const openFreeMap: StreetSource = {
  tiles: "https://tiles.openfreemap.org/planet",
  credit: [
    { text: "OpenFreeMap", href: "https://openfreemap.org" },
    { text: "© OpenMapTiles", href: "https://www.openmaptiles.org" },
    { text: "Data from OpenStreetMap", href: "https://www.openstreetmap.org/copyright" },
  ],
};

interface Settings {
  base: MapBase;
  source: StreetSource;
  hide?: readonly StreetDetail[];
  language?: string;
}

const SettingsContext = createContext<Settings>({ base: "plain", source: openFreeMap });

export const useMapSettings = (): Settings => useContext(SettingsContext);

export interface MapSettingsProps {
  /** What every map inside is drawn on, unless a map says otherwise. @default "plain" */
  base?: MapBase;
  /** The map service for streets. @default OpenFreeMap */
  source?: Partial<StreetSource>;
  /** What street maps leave out, such as `["buildings", "railways"]`. */
  hide?: readonly StreetDetail[];
  /**
   * The names on street maps. "latin" is English, or else the name in Latin letters. "local" adds
   * the name as people there write it. A language code such as "de" uses that language first.
   * @default "latin"
   */
  language?: string;
  children: ReactNode;
}

/** Put once near the root of an app: every map inside then uses the same base and map service. */
export function MapSettings({
  base,
  source,
  hide,
  language,
  children,
}: MapSettingsProps): ReactElement {
  const outer = useMapSettings();
  const value = useMemo(
    () => ({
      base: base ?? outer.base,
      source: { ...outer.source, ...source },
      hide: hide ?? outer.hide,
      language: language ?? outer.language,
    }),
    [base, source, hide, language, outer],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
