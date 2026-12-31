import type { IconComponent } from "@vera-ui/react";
import type { DateValue } from "@vera-ui/react/kit";
import type { ReactNode } from "react";
import type { Bounds, LngLat } from "./camera";

/** Green, amber and red also get a shape of their own on the marker. */
export type MapTone = "default" | "success" | "warning" | "danger" | "neutral";

/** Something at one spot: a depot, a truck, a customer. */
export interface MapPlace {
  id: string;
  /** Longitude, then latitude. */
  at: LngLat;
  /** In Title Case: "Albany Depot", "UTT-6173". */
  title: string;
  /** A second line in its details and in the list. */
  note?: string;
  icon?: IconComponent;
  /** @default "default" */
  tone?: MapTone;
  /** What the tone means, in words: "Delayed", "Out of Service". */
  status?: string;
  /** Which way it moves, in degrees from north. Moving things are round, places stand on a pole. */
  heading?: number;
  /** Draws it as a round marker, for vans and people. */
  moving?: boolean;
  /** Draws it as a vessel from above, with her bow on the heading, instead of a disc. */
  shape?: "vessel";
  /** Leaves its name off the map, when the page already says it. It still shows on hover. */
  unnamed?: boolean;
  /** When this position was measured. Old ones turn gray and say how old they are. */
  seen?: DateValue;
  /** Which of the map's `kinds` it is, so people can hide it with the key under the map. */
  kind?: string;
}

/** A line: a planned way, the way something went, or a connection. */
export interface MapRoute {
  id: string;
  /** The way, from the start to the end. */
  points: readonly LngLat[];
  /** "New York to Portland" */
  label: string;
  /** A second line in its card. */
  note?: string;
  /** How it goes, on a small plate on the line: "48 min Late". Far out, the plate is hidden. */
  status?: string;
  /**
   * Parts of one trip share this, such as the way that was driven and the way that is planned.
   * They light up together, and a `status` on one of them stands for all.
   */
  trip?: string;
  /** Planned ways are dotted, actual ones solid, and `ahead` is the pale rest of one that is under way. @default "actual" */
  state?: "planned" | "actual" | "ahead";
  /** @default "default" */
  tone?: "default" | "danger" | "neutral";
  /** Which of the map's `kinds` it is, so people can hide it with the key under the map. */
  kind?: string;
}

/** A part of the map: a delivery zone, a site, a no-go area. */
export interface MapArea {
  id: string;
  label: string;
  /** A second line in its card. */
  note?: string;
  /** Its border, as a list of spots, */
  border?: readonly LngLat[];
  /** or everything within some kilometers of a spot. */
  around?: { at: LngLat; km: number };
  tone?: "default" | "warning" | "danger" | "neutral";
  /** Which of the map's `kinds` it is, so people can hide it with the key under the map. */
  kind?: string;
}

/** A row in the key of a map: what one sort of thing is called. */
export interface MapKind {
  /** The `kind` of the places, routes and areas that belong to it. */
  id: string;
  /** In Title Case: "Vans", "Planned Routes". */
  name: string;
}

/** What `children` of a map can use to draw things of their own. */
export interface MapContext {
  /** Pixels from the top left corner of the map. */
  toPixels: (at: LngLat) => { x: number; y: number };
  /** The spot under a place on the screen, in client pixels. */
  fromClient: (x: number, y: number) => LngLat;
  zoom: number;
  bounds: Bounds;
  width: number;
  height: number;
  /** Moves the view: to one spot, or so that several can be seen. */
  show: (spots: LngLat | readonly LngLat[], options?: { zoom?: number; instant?: boolean }) => void;
}

export type MapDetails<Place extends MapPlace> = (place: Place) => ReactNode;
