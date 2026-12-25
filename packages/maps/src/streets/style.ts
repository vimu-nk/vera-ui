import type { StyleSpecification } from "maplibre-gl";
import type { StreetSource } from "../settings";

export interface StreetColors {
  land: string;
  water: string;
  green: string;
  built: string;
  road: string;
  roadEdge: string;
  building: string;
  border: string;
  label: string;
  strong: string;
  waterLabel: string;
}

const VARIABLES: Record<keyof StreetColors, string> = {
  land: "--vera-map-land",
  water: "--vera-map-water",
  green: "--vera-color-accent-green-subtlest",
  built: "--vera-color-layer-02",
  road: "--vera-color-layer-raised",
  roadEdge: "--vera-map-border",
  building: "--vera-color-layer-02",
  border: "--vera-map-country",
  label: "--vera-map-label",
  strong: "--vera-map-tip-title",
  waterLabel: "--vera-map-coast",
};

/** The colors of the theme around the map, as plain rgb, which is all a map engine reads. */
export function readColors(el: HTMLElement): StreetColors {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  const probe = document.createElement("span");
  el.append(probe);
  const out = {} as StreetColors;
  for (const [name, variable] of Object.entries(VARIABLES)) {
    probe.style.color = `var(${variable})`;
    const color = getComputedStyle(probe).color;
    if (pen) {
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = color;
      pen.fillRect(0, 0, 1, 1);
      const [r, g, b] = pen.getImageData(0, 0, 1, 1).data;
      out[name as keyof StreetColors] = `rgb(${r},${g},${b})`;
    }
  }
  probe.remove();
  return out;
}

type Layers = StyleSpecification["layers"];

/** A quiet street map: roads as pale ribbons and few words, so what an app puts on it stands out. */
export function streetStyle(
  {
    tiles,
    glyphs,
    fonts = { regular: "Noto Sans Regular", bold: "Noto Sans Bold", italic: "Noto Sans Italic" },
  }: StreetSource,
  color: StreetColors,
): StyleSpecification {
  const from = { source: "streets" } as const;
  const halo = { "text-halo-color": color.land, "text-halo-width": 1.4 };
  const name = ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]] as const;
  const road = (
    id: string,
    classes: string[],
    minzoom: number,
    widths: [number, number][],
  ): Layers => {
    const width = (more: number) => [
      "interpolate",
      ["exponential", 1.5],
      ["zoom"],
      ...widths.flatMap(([zoom, wide]) => [zoom, wide + more]),
    ];
    const shared = {
      ...from,
      type: "line",
      "source-layer": "transportation",
      minzoom,
      filter: ["in", ["get", "class"], ["literal", classes]],
      layout: { "line-cap": "round", "line-join": "round" },
    };
    return [
      {
        ...shared,
        id: `${id}-edge`,
        paint: { "line-color": color.roadEdge, "line-width": width(1.4) },
      },
      { ...shared, id, paint: { "line-color": color.road, "line-width": width(0) } },
    ] as unknown as Layers;
  };
  const place = (
    id: string,
    classes: string[],
    minzoom: number,
    maxzoom: number,
    sizes: [number, number, number, number],
    strong: boolean,
  ): Layers =>
    [
      {
        ...from,
        id,
        type: "symbol",
        "source-layer": "place",
        minzoom,
        maxzoom,
        filter: ["in", ["get", "class"], ["literal", classes]],
        layout: {
          "text-field": name,
          "text-font": [strong ? fonts.bold : fonts.regular],
          "text-size": ["interpolate", ["linear"], ["zoom"], ...sizes],
          "text-max-width": 8,
          "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
        },
        paint: { "text-color": strong ? color.strong : color.label, ...halo },
      },
    ] as unknown as Layers;
  const area = (id: string, layer: string, fill: string, classes?: string[], minzoom = 0): Layers =>
    [
      {
        ...from,
        id,
        type: "fill",
        "source-layer": layer,
        minzoom,
        ...(classes ? { filter: ["in", ["get", "class"], ["literal", classes]] } : {}),
        paint: { "fill-color": fill },
      },
    ] as unknown as Layers;
  return {
    version: 8,
    glyphs,
    sources: { streets: { type: "vector", url: tiles } },
    layers: [
      { id: "ground", type: "background", paint: { "background-color": color.land } },
      ...area(
        "built",
        "landuse",
        color.built,
        ["residential", "commercial", "industrial", "retail"],
        9,
      ),
      ...area("green", "landcover", color.green, ["wood", "grass", "wetland", "farmland"], 7),
      ...area("parks", "park", color.green, undefined, 8),
      ...area("water", "water", color.water),
      {
        ...from,
        id: "rivers",
        type: "line",
        "source-layer": "waterway",
        minzoom: 8,
        paint: {
          "line-color": color.water,
          "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.8, 16, 5],
        },
      },
      ...road("paths", ["path", "track", "service"], 14, [
        [14, 0.6],
        [18, 4],
      ]),
      ...road("streets", ["minor", "tertiary"], 11, [
        [11, 0.4],
        [14, 2.4],
        [18, 13],
      ]),
      ...road("roads", ["secondary", "primary"], 8, [
        [8, 0.5],
        [12, 2.4],
        [18, 17],
      ]),
      ...road("motorways", ["trunk", "highway"], 5, [
        [5, 0.6],
        [12, 3.4],
        [18, 21],
      ]),
      {
        ...from,
        id: "rails",
        type: "line",
        "source-layer": "transportation",
        minzoom: 11,
        filter: ["==", ["get", "class"], "rail"],
        paint: { "line-color": color.border, "line-width": 1, "line-dasharray": [3, 3] },
      },
      {
        ...from,
        id: "buildings",
        type: "fill",
        "source-layer": "building",
        minzoom: 14,
        paint: { "fill-color": color.building, "fill-outline-color": color.roadEdge },
      },
      {
        ...from,
        id: "borders",
        type: "line",
        "source-layer": "boundary",
        filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
        paint: { "line-color": color.border, "line-width": 1 },
      },
      {
        ...from,
        id: "road-names",
        type: "symbol",
        "source-layer": "transportation_name",
        minzoom: 13,
        layout: {
          "symbol-placement": "line",
          "text-field": name as never,
          "text-font": [fonts.regular],
          "text-size": 11,
        },
        paint: { "text-color": color.label, ...halo },
      },
      {
        ...from,
        id: "water-names",
        type: "symbol",
        "source-layer": "water_name",
        layout: {
          "text-field": name as never,
          "text-font": [fonts.italic],
          "text-size": 12,
          "text-max-width": 6,
        },
        paint: {
          "text-color": color.waterLabel,
          "text-halo-color": color.water,
          "text-halo-width": 1,
        },
      },
      ...place("suburbs", ["suburb", "neighborhood", "quarter"], 11, 17, [11, 11, 16, 14], false),
      ...place("towns", ["town", "village"], 8, 15, [8, 11, 14, 15], false),
      ...place("cities", ["city"], 4, 14, [4, 11, 12, 18], true),
      ...place("countries", ["country"], 1, 7, [1, 10, 6, 16], true),
    ],
  };
}
