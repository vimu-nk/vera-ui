import { createContext, type ReactElement, type ReactNode, useContext, useMemo } from "react";

/** What a map is drawn on: Vera's own plain world, or streets from a map service. */
export type MapBase = "plain" | "streets";

/** Where the streets come from. Any service with OpenMapTiles vector tiles fits. */
export interface StreetSource {
  /** The address of the tile list (TileJSON). */
  tiles: string;
  /** Where the letters on the map come from, with `{fontstack}` and `{range}`. */
  glyphs: string;
  /** Three fonts that the service has. */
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
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  fonts: { regular: "Noto Sans Regular", bold: "Noto Sans Bold", italic: "Noto Sans Italic" },
  credit: [
    { text: "OpenFreeMap", href: "https://openfreemap.org" },
    { text: "© OpenMapTiles", href: "https://www.openmaptiles.org" },
    { text: "Data from OpenStreetMap", href: "https://www.openstreetmap.org/copyright" },
  ],
};

interface Settings {
  base: MapBase;
  source: StreetSource;
}

const SettingsContext = createContext<Settings>({ base: "plain", source: openFreeMap });

export const useMapSettings = (): Settings => useContext(SettingsContext);

export interface MapSettingsProps {
  /** What every map inside is drawn on, unless a map says otherwise. @default "plain" */
  base?: MapBase;
  /** The map service for streets. @default OpenFreeMap */
  source?: Partial<StreetSource>;
  children: ReactNode;
}

/** Put once near the root of an app: every map inside then uses the same base and map service. */
export function MapSettings({ base, source, children }: MapSettingsProps): ReactElement {
  const outer = useMapSettings();
  const value = useMemo(
    () => ({ base: base ?? outer.base, source: { ...outer.source, ...source } }),
    [base, source, outer],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
