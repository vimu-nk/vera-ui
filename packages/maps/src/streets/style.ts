import type { GeoJSONSource, StyleSpecification } from "maplibre-gl";
import type { StreetDetail, StreetSource } from "../settings";
import { COVERED, signName } from "./signs";

export interface StreetColors {
  land: string;
  water: string;
  shore: string;
  green: string;
  built: string;
  road: string;
  roadEdge: string;
  motorway: string;
  motorwayEdge: string;
  building: string;
  buildingEdge: string;
  rail: string;
  campus: string;
  pitch: string;
  runway: string;
  transit: string;
  roadNumber: string;
  roadNumberEdge: string;
  sign: string;
  border: string;
  label: string;
  waterLabel: string;
}

const VARIABLES: Record<keyof StreetColors, string> = {
  land: "--vera-map-land",
  water: "--vera-map-water",
  shore: "--vera-map-coast",
  green: "--vera-map-park",
  built: "--vera-map-built",
  road: "--vera-map-road",
  roadEdge: "--vera-map-road-edge",
  motorway: "--vera-map-motorway",
  motorwayEdge: "--vera-map-motorway-edge",
  building: "--vera-map-building",
  buildingEdge: "--vera-map-building-edge",
  rail: "--vera-map-rail",
  campus: "--vera-map-campus",
  pitch: "--vera-map-pitch",
  runway: "--vera-map-runway",
  transit: "--vera-map-transit",
  roadNumber: "--vera-map-road-number",
  roadNumberEdge: "--vera-map-road-number-edge",
  sign: "--vera-map-sign",
  border: "--vera-map-country",
  label: "--vera-map-street-label",
  waterLabel: "--vera-map-water-label",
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

const familyOf = (el: HTMLElement): string =>
  getComputedStyle(el).getPropertyValue("--vera-font-family-sans") || "sans-serif";

type Fonts = Record<"regular" | "medium" | "italic", string[]>;

/** Letters that stand for every alphabet the fonts of Vera have, so all of their files load. */
const ALPHABETS = "aōếЖΩ";

/**
 * The font of the app, for a map engine that reads the weight from the first name in the list.
 * No font has these first names, so the browser goes on to the next one. The engine draws letters
 * thicker than a page does, so each kind is one weight lighter than it should look.
 */
export function readFonts(el: HTMLElement): Fonts {
  const list = familyOf(el)
    .split(",")
    .map((name) => name.trim().replace(/^["']|["']$/g, ""));
  return { regular: ["Map Light", ...list], medium: list, italic: ["Map Light Italic", ...list] };
}

/** The engine keeps the first shape it draws of a letter, so the font has to be there before. */
export const loadFonts = (el: HTMLElement): Promise<unknown> =>
  Promise.allSettled(
    ["300", "400", "italic 300"].map((kind) =>
      document.fonts.load(`${kind} 12px ${familyOf(el)}`, ALPHABETS),
    ),
  );

type Layers = StyleSpecification["layers"];

const NOTO = {
  regular: "Noto Sans Regular",
  bold: "Noto Sans Bold",
  italic: "Noto Sans Italic",
};

const TUNNEL = ["==", ["get", "brunnel"], "tunnel"];
const oneOf = (key: string, values: readonly string[]) => ["in", ["get", key], ["literal", values]];

/** What people look for near a place. No shops or restaurants: those are mostly brand names. */
const USEFUL = [
  "hospital",
  "school",
  "college",
  "library",
  "fuel",
  "town_hall",
  "museum",
  "police",
  "post",
  "pharmacy",
  "park",
];
/** Small places that come under the same classes. */
const TOO_SMALL = [
  "doctors",
  "clinic",
  "dentist",
  "veterinary",
  "books",
  "music_school",
  "language_school",
];

/** The spots where something of the app lies, so no name of the map starts there. */
export type Taken = Parameters<GeoJSONSource["setData"]>[0];
export const NOTHING: Taken = { type: "FeatureCollection", features: [] };

/**
 * A street map in grays: clear roads and few words. Color belongs to what an app puts on it, so
 * nothing here is blue but the water.
 */
export function streetStyle(
  { tiles, glyphs, fonts: served = NOTO }: StreetSource,
  color: StreetColors,
  own: Fonts,
  { hide = [], language = "latin" }: { hide?: readonly StreetDetail[]; language?: string } = {},
  taken: Taken = NOTHING,
): StyleSpecification {
  const seen = (layer: StreetDetail, layers: Layers): Layers =>
    hide.includes(layer) ? [] : layers;
  const from = { source: "streets" } as const;
  const fonts: Fonts = glyphs
    ? { regular: [served.regular], medium: [served.bold], italic: [served.italic] }
    : own;
  const halo = { "text-halo-color": color.land, "text-halo-width": 1.25, "text-halo-blur": 0.25 };
  // As `type-label-01`, the style of names on the plain map.
  const letters = { "text-size": 12, "text-letter-spacing": 0.02 };
  // Places that nobody wrote in Latin letters yet are left out, unless the app asks for local names.
  const latin = [
    "coalesce",
    ["get", "name:en"],
    ["get", "name:latin"],
    ["case", ["has", "name:nonlatin"], "", ["get", "name"]],
  ];
  const named = (between: string): unknown => {
    if (language === "latin") return latin;
    if (language !== "local") return ["coalesce", ["get", `name:${language}`], latin];
    const both = ["concat", latin, between, ["get", "name"]];
    return [
      "case",
      ["any", ["==", latin, ""], ["!", ["has", "name:nonlatin"]], ["==", latin, ["get", "name"]]],
      ["get", "name"],
      both,
    ];
  };
  const name = named("\n");
  const road = (
    id: string,
    classes: string[],
    minzoom: number,
    widths: [number, number][],
    [fill, edge] = [color.road, color.roadEdge],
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
      filter: ["all", oneOf("class", classes), ["!", TUNNEL]],
      layout: { "line-cap": "round", "line-join": "round" },
    };
    return [
      {
        ...shared,
        id: `${id}-edge`,
        paint: { "line-color": edge, "line-width": width(1.2) },
      },
      { ...shared, id, paint: { "line-color": fill, "line-width": width(0) } },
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
        filter: oneOf("class", classes),
        layout: {
          "text-field": name,
          "text-font": strong ? fonts.medium : fonts.regular,
          ...letters,
          "text-size": ["interpolate", ["linear"], ["zoom"], ...sizes],
          "text-max-width": 8,
          "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
        },
        // Thin letters turn pale in the engine, so they get the full color of the text.
        paint: { "text-color": color.label, ...halo },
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
        ...(classes ? { filter: oneOf("class", classes) } : {}),
        paint: { "fill-color": fill },
      },
    ] as unknown as Layers;
  /** A sign with its name on the right. Where there is no room for the name, the sign stays. */
  const signs = (id: string, minzoom: number, ink: string, filter: unknown): Layers =>
    [
      {
        ...from,
        id,
        type: "symbol",
        "source-layer": "poi",
        minzoom,
        filter,
        layout: {
          "icon-image": ["concat", ["get", "class"], signName("", ink, color.land)],
          "icon-padding": 10,
          "text-field": hide.includes("names") ? "" : name,
          "text-font": fonts.regular,
          ...letters,
          "text-size": 11.5,
          "text-anchor": "left",
          "text-justify": "left",
          "text-offset": [0.95, 0],
          "text-max-width": 9,
          "text-padding": 6,
          "text-optional": true,
          "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
        },
        paint: { "text-color": ink, ...halo },
      },
    ] as unknown as Layers;
  const roads = [
    ...road("paths", ["path", "track", "service"], 14, [
      [14, 0.6],
      [18, 4],
    ]),
    ...road("streets", ["minor", "tertiary"], 11, [
      [11, 0.4],
      [14, 2.6],
      [18, 14],
    ]),
    ...road("roads", ["secondary", "primary"], 8, [
      [8, 0.6],
      [12, 2.8],
      [18, 18],
    ]),
    ...road(
      "motorways",
      ["trunk", "motorway"],
      5,
      [
        [5, 0.4],
        [9, 1.2],
        [12, 3],
        [18, 20],
      ],
      [color.motorway, color.motorwayEdge],
    ),
  ];
  // Every edge lies under every road, so no line crosses a junction.
  const ways = [
    ...roads.filter(({ id }) => id.endsWith("-edge")),
    ...roads.filter(({ id }) => !id.endsWith("-edge")),
  ];
  return {
    version: 8,
    ...(glyphs ? { glyphs } : {}),
    sources: {
      streets: { type: "vector", url: tiles },
      [COVERED]: { type: "geojson", data: taken },
    },
    layers: [
      { id: "ground", type: "background", paint: { "background-color": color.land } },
      ...area(
        "built",
        "landuse",
        color.built,
        ["residential", "commercial", "industrial", "retail"],
        9,
      ),
      ...seen(
        "places",
        area(
          "campuses",
          "landuse",
          color.campus,
          ["hospital", "school", "college", "university"],
          11,
        ),
      ),
      ...seen(
        "parks",
        area(
          "pitches",
          "landuse",
          color.pitch,
          ["pitch", "cemetery", "stadium", "playground", "track"],
          13,
        ),
      ),
      ...seen("parks", [
        ...area("green", "landcover", color.green, ["wood", "grass", "wetland"], 7),
        ...area("parks", "park", color.green, undefined, 8),
      ]),
      // The shore as on the plain map. The water covers the inner half of the line, and with it the
      // edges between two parts of the same water.
      {
        ...from,
        id: "shore",
        type: "line",
        "source-layer": "water",
        filter: ["==", ["geometry-type"], "Polygon"],
        paint: {
          "line-color": color.shore,
          "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.8, 13, 2],
        },
      },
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
      {
        ...from,
        id: "piers",
        type: "fill",
        "source-layer": "transportation",
        minzoom: 12,
        filter: ["==", ["geometry-type"], "Polygon"],
        paint: { "fill-color": color.land },
      },
      ...seen("airports", [
        {
          ...from,
          id: "runways",
          type: "line",
          "source-layer": "aeroway",
          minzoom: 10,
          paint: {
            "line-color": color.runway,
            "line-width": [
              "interpolate",
              ["exponential", 1.5],
              ["zoom"],
              11,
              ["match", ["get", "class"], "runway", 2, 0.6],
              16,
              ["match", ["get", "class"], "runway", 40, 12],
            ],
          },
        },
      ] as unknown as Layers),
      ...seen("ferries", [
        {
          ...from,
          id: "ferries",
          type: "line",
          "source-layer": "transportation",
          minzoom: 10,
          filter: ["==", ["get", "class"], "ferry"],
          paint: {
            "line-color": color.waterLabel,
            "line-width": 1,
            "line-dasharray": [5, 4],
            "line-opacity": 0.4,
          },
        },
      ] as unknown as Layers),
      ...seen("buildings", [
        {
          ...from,
          id: "buildings",
          type: "fill",
          "source-layer": "building",
          minzoom: 14,
          paint: {
            "fill-color": color.building,
            "fill-outline-color": color.buildingEdge,
            "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0, 14.6, 1],
          },
        },
      ] as Layers),
      ...seen("roads", [
        {
          ...from,
          id: "tunnels",
          type: "line",
          "source-layer": "transportation",
          minzoom: 11,
          filter: [
            "all",
            TUNNEL,
            oneOf("class", ["motorway", "trunk", "primary", "secondary", "tertiary"]),
          ],
          paint: {
            "line-color": color.motorway,
            "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 11, 1.4, 18, 14],
            "line-dasharray": [1.6, 1.2],
            "line-opacity": 0.5,
          },
        } as unknown as Layers[number],
        ...ways,
      ]),
      ...seen("railways", [
        {
          ...from,
          id: "rails",
          type: "line",
          "source-layer": "transportation",
          minzoom: 11,
          // Without the tracks of yards and sidings, which turn into a dark patch.
          filter: ["all", ["==", ["get", "class"], "rail"], ["!", ["has", "service"]]],
          paint: { "line-color": color.rail, "line-width": 1, "line-dasharray": [4, 3] },
        },
        {
          ...from,
          id: "subways",
          type: "line",
          "source-layer": "transportation",
          minzoom: 11,
          filter: ["==", ["get", "class"], "transit"],
          paint: {
            "line-color": color.transit,
            "line-width": ["interpolate", ["linear"], ["zoom"], 11, 0.8, 16, 2],
            "line-opacity": 0.55,
          },
        },
      ] as Layers),
      {
        ...from,
        id: "states",
        type: "line",
        "source-layer": "boundary",
        filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]],
        paint: {
          "line-color": color.border,
          "line-width": 0.8,
          "line-dasharray": [4, 3],
          "line-opacity": 0.8,
        },
      },
      {
        ...from,
        id: "borders",
        type: "line",
        "source-layer": "boundary",
        filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
        paint: { "line-color": color.border, "line-width": 1 },
      },
      ...seen("roads", [
        {
          ...from,
          id: "one-ways",
          type: "symbol",
          "source-layer": "transportation",
          minzoom: 15,
          filter: [
            "all",
            ["==", ["get", "oneway"], 1],
            oneOf("class", ["minor", "tertiary", "secondary", "primary"]),
          ],
          layout: {
            "symbol-placement": "line",
            "symbol-spacing": 150,
            "icon-image": signName("arrow", color.sign, color.land),
            "icon-rotation-alignment": "map",
            "icon-size": 0.8,
          },
          paint: { "icon-opacity": 0.8 },
        } as unknown as Layers[number],
      ]),
      ...(hide.includes("roads")
        ? []
        : seen("names", [
            {
              ...from,
              id: "road-names",
              type: "symbol",
              "source-layer": "transportation_name",
              minzoom: 13,
              layout: {
                "symbol-placement": "line",
                "text-field": named("  ") as never,
                "text-font": fonts.regular,
                ...letters,
              },
              paint: { "text-color": color.label, ...halo },
            },
            {
              ...from,
              id: "road-numbers",
              type: "symbol",
              "source-layer": "transportation_name",
              minzoom: 8,
              filter: [
                "all",
                ["has", "ref"],
                // The points are the exits of a motorway, and their numbers look like roads.
                ["!=", ["geometry-type"], "Point"],
                oneOf("class", ["motorway", "trunk", "primary"]),
                ["<=", ["get", "ref_length"], 6],
              ],
              layout: {
                "symbol-placement": ["step", ["zoom"], "point", 11, "line"],
                "symbol-spacing": 320,
                "text-field": ["get", "ref"],
                "text-font": fonts.medium,
                "text-size": 10.5,
                "text-rotation-alignment": "viewport",
                "icon-image": signName("number", color.roadNumberEdge, color.roadNumber),
                "icon-text-fit": "both",
                "icon-rotation-alignment": "viewport",
              },
              paint: { "text-color": color.label },
            },
          ] as unknown as Layers)),
      ...seen("names", [
        {
          ...from,
          id: "water-names",
          type: "symbol",
          "source-layer": "water_name",
          layout: {
            "text-field": name as never,
            "text-font": fonts.italic,
            ...letters,
            "text-max-width": 6,
          },
          paint: {
            "text-color": color.waterLabel,
            "text-halo-color": color.water,
            "text-halo-width": 1,
            "text-halo-blur": 0.25,
          },
        } as Layers[number],
        ...place("suburbs", ["suburb", "neighborhood", "quarter"], 11, 17, [11, 12, 16, 12], false),
      ]),
      // The later a layer comes, the sooner it gets room for its words.
      ...seen(
        "places",
        signs("places", 13.6, color.sign, [
          "all",
          oneOf("class", USEFUL),
          ["!", oneOf("subclass", TOO_SMALL)],
          // The best known first, and more of them the closer people come.
          ["<=", ["get", "rank"], ["step", ["zoom"], 14, 14.5, 20, 16, 60]],
        ]),
      ),
      ...seen(
        "railways",
        signs("stations", 12.6, color.label, [
          "all",
          ["==", ["get", "class"], "railway"],
          oneOf("subclass", ["station", "subway", "halt"]),
        ]),
      ),
      ...seen(
        "ferries",
        signs("ferry-terminals", 12.6, color.label, ["==", ["get", "class"], "ferry_terminal"]),
      ),
      ...seen("names", [
        ...place("towns", ["town", "village"], 8, 15, [8, 12, 14, 13], false),
        ...place("cities", ["city"], 3, 14, [4, 12, 12, 14], true),
        ...place("countries", ["country"], 1, 7, [1, 12, 6, 14], true),
      ]),
      ...(hide.includes("names")
        ? []
        : seen("airports", [
            {
              ...from,
              id: "airport-names",
              type: "symbol",
              "source-layer": "aerodrome_label",
              minzoom: 9,
              filter: ["has", "iata"],
              layout: {
                "text-field": ["concat", name, " (", ["get", "iata"], ")"],
                "text-font": fonts.medium,
                ...letters,
                "text-max-width": 9,
              },
              paint: { "text-color": color.label, ...halo },
            },
          ] as unknown as Layers)),
      // The last layer gets its room first, so the names go where nothing of the app lies.
      {
        id: COVERED,
        type: "symbol",
        source: COVERED,
        layout: { "icon-image": COVERED, "icon-allow-overlap": true, "icon-padding": 0 },
      },
    ],
  };
}
