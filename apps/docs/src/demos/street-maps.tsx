import { MapSettings } from "@vera-ui/maps";
import worker from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import type { ReactElement, ReactNode } from "react";

/** Gives the maps in an example streets. In an app this stands once, near the root. */
export function StreetMaps({ children }: { children: ReactNode }): ReactElement {
  return (
    <MapSettings base="streets" source={{ worker }}>
      {children}
    </MapSettings>
  );
}
