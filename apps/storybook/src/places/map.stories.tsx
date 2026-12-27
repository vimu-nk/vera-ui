import { type LngLat, type MapPlace, MapSettings, MapView } from "@vera-ui/maps";
import { KeyValueList } from "@vera-ui/react";
import worker from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { fleet, sites, towns, trips, zones } from "./data-maps";
import { northeast } from "./data-northeast";

const meta = preview.meta({
  title: "Projects, People and Places/Map",
  component: MapView,
  parameters: { layout: "padded" },
});

/**
 * Places stand on small flags. Press one to read more. The map needs no map service: Vera brings
 * its own world. Drag it, use the buttons, or press it once and use the wheel or the arrow keys.
 */
export const Places = meta.story({
  render: () => (
    <MapView
      label="Our Sites"
      places={sites}
      names={towns}
      land={northeast}
      height={520}
      renderDetails={(site) => (
        <KeyValueList
          layout="beside"
          items={[
            { label: "People", value: site.people },
            { label: "Manager", value: site.manager },
            { label: "Area", value: site.area },
          ]}
        />
      )}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const plant = await canvas.findByRole("button", { name: /Buffalo Plant/ });
    await userEvent.click(plant);
    const card = await canvas.findByRole("region", { name: "Buffalo Plant" });
    await waitFor(() => expect(within(card).getByText("Francis Nelson")).toBeVisible(), {
      timeout: 4000,
    });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("region", { name: "Buffalo Plant" })).toBeNull());
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: /Buffalo Plant/ })).toHaveFocus(),
    );
    await settled();
  },
});

/**
 * Things that move are round and point where they go. A position that is old turns gray and says
 * so, because an old position looks just like a new one otherwise. Solid lines were driven,
 * dotted ones are still planned.
 */
export const VehiclesAndRoutes = meta.story({
  name: "Vehicles and Routes",
  render: () => (
    <MapView
      label="Fleet Right Now"
      places={fleet}
      routes={trips}
      names={towns}
      land={northeast}
      height={520}
      defaultSelected="t2"
      renderDetails={(truck) => (
        <KeyValueList
          layout="beside"
          items={[
            { label: "Driver", value: truck.driver },
            { label: "Load", value: truck.load },
            { label: "Speed", value: `${truck.speed} km/h` },
          ]}
        />
      )}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("region", { name: "MME-7970" })).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /BAU-9321, position from 1 hr ago/ }),
    ).toBeInTheDocument();
    await settled();
  },
});

/** Zones, sites and places to stay away from, as circles or with a border of their own. */
export const Areas = meta.story({
  render: () => (
    <MapView
      label="Delivery Areas"
      areas={zones}
      places={sites.slice(0, 3)}
      names={towns}
      land={northeast}
      height={480}
    />
  ),
});

const words = [
  "Jersey City",
  "Hoboken",
  "Astoria",
  "Yonkers",
  "Newark",
  "Flushing",
  "Hartford",
  "Richmond",
];
const customers: MapPlace[] = Array.from({ length: 640 }, (_, i) => {
  const wave = (n: number) => (((Math.sin(n * 127.1) * 43758.5453) % 1) + 1) % 1;
  const [x, y, spread] = (
    [
      [-74.35, 40.9, 0.55],
      [-75.6, 40.3, 0.6],
      [-73.9, 42.7, 0.35],
      [-72.3, 42.1, 0.5],
      [-78.4, 42.7, 0.35],
      [-77.1, 39.3, 0.4],
    ] as const
  )[Math.floor(wave(i) * 6)] ?? [-74, 41, 0.3];
  const turn = wave(i + 0.3) * 6.283;
  const far = Math.sqrt(wave(i + 0.7)) * spread;
  return {
    id: `c${i}`,
    title: `${words[i % words.length]} Customer ${i + 1}`,
    at: [x + Math.cos(turn) * far * 1.5, y + Math.sin(turn) * far] as LngLat,
    ...(i % 97 === 5 ? { tone: "danger" as const, status: "Payment Overdue" } : {}),
  };
});

/**
 * 640 customers. Those that would cover each other join into a group with their number, and with
 * the most serious sign among them. Press a group to look closer.
 */
export const ManyPlaces = meta.story({
  render: () => (
    <MapView label="Customers" places={customers} names={towns} land={northeast} height={520} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const groups = await canvas.findAllByRole("button", { name: /places close together/ });
    await expect(groups.length).toBeGreaterThan(3);
    await settled();
  },
});

const offices: MapPlace[] = [
  { id: "nyc", title: "New York", at: [-74.01, 40.71] },
  { id: "chi", title: "Chicago", at: [-87.63, 41.88] },
  { id: "den", title: "Denver", at: [-104.99, 39.74] },
  { id: "mia", title: "Miami", at: [-80.19, 25.76] },
  { id: "hou", title: "Houston", at: [-95.37, 29.76] },
  { id: "lon", title: "London", at: [-0.13, 51.51] },
  { id: "lax", title: "Los Angeles", at: [-118.24, 34.05] },
  { id: "hnl", title: "Honolulu", at: [-157.86, 21.31] },
  {
    id: "anc",
    title: "Anchorage",
    at: [-149.9, 61.22],
    tone: "warning",
    status: "Office Moves on Friday",
  },
];

/** The whole world, with offices in nine cities. Finer coast lines load when people look closer. */
export const World = meta.story({
  render: () => <MapView label="Offices Around the World" places={offices} height={480} />,
});

/**
 * Streets come from a map service, in Vera's colors. One setting near the root of an app picks
 * the service for every map. If it cannot be reached, people still get the plain map.
 */
export const Streets = meta.story({
  render: () => (
    <MapSettings base="streets" source={{ worker }}>
      <MapView
        label="Sites in New York"
        places={sites.slice(0, 3)}
        names={towns}
        land={northeast}
        height={480}
      />
    </MapSettings>
  ),
});

/**
 * What a street map shows is up to the app: leave out buildings, railways, parks, roads or names,
 * and choose the language of the names. Try both under Controls.
 */
export const WhatStreetsShow = meta.story({
  args: {
    label: "Sites in New York",
    places: sites.slice(0, 3),
    center: [-74.006, 40.713],
    zoom: 11,
    height: 480,
    hide: ["railways"],
    language: "latin",
  },
  argTypes: {
    hide: {
      control: "inline-check",
      options: ["roads", "buildings", "parks", "railways", "names"],
    },
    language: { control: "select", options: ["latin", "local", "de", "fr", "es"] },
  },
  render: (args) => (
    <MapSettings base="streets" source={{ worker }}>
      <MapView {...args} />
    </MapSettings>
  ),
});

/** A map of one region that people cannot leave, not by dragging and not by zooming out. */
export const StaysInOneArea = meta.story({
  args: {
    label: "Our Sites",
    places: sites,
    names: towns,
    land: northeast,
    within: [-80, 39.5, -71.5, 45.2],
    height: 480,
    onMove: fn(),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const map = await canvas.findByRole("group", { name: "Map" });
    const seen = () => (args.onMove as ReturnType<typeof fn>).mock.lastCall?.[0] ?? [];
    for (let i = 0; i < 4; i += 1) await fireEvent.keyDown(map, { key: "+" });
    for (let i = 0; i < 60; i += 1) await fireEvent.keyDown(map, { key: "ArrowLeft" });
    await waitFor(() => expect(seen()[0]).toBeCloseTo(-80, 2));
    for (let i = 0; i < 120; i += 1) await fireEvent.keyDown(map, { key: "ArrowDown" });
    await waitFor(() => expect(seen()[1]).toBeCloseTo(39.5, 2));
    for (let i = 0; i < 12; i += 1) await fireEvent.keyDown(map, { key: "-" });
    await waitFor(() => expect(canvas.getByRole("button", { name: "Zoom Out" })).toBeDisabled());
    await settled();
  },
});

/** A part without a map service: the message and a way to try again. */
export const NoStreets = meta.story({
  render: () => (
    <MapView
      label="Sites in New York"
      base="streets"
      places={sites.slice(0, 3)}
      names={towns}
      land={northeast}
      height={360}
    />
  ),
  decorators: [
    (Part) => (
      <MapSettings source={{ tiles: "http://127.0.0.1:9/none", worker }}>
        <Part />
      </MapSettings>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByRole("button", { name: "Try Again" })).toBeVisible(), {
      timeout: 12_000,
    });
    await settled();
  },
});

/** The map moves with the keyboard and with buttons, and so do the places on it. */
export const WithoutAMouse = meta.story({
  name: "Without a Mouse",
  render: () => (
    <MapView label="Our Sites" places={sites} names={towns} land={northeast} height={440} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const map = await canvas.findByRole("group", { name: "Map" });
    const place = () => canvasElement.querySelector("ul")?.style.translate;
    const before = place();
    map.focus();
    await fireEvent.keyDown(map, { key: "ArrowRight" });
    await waitFor(() => expect(place()).not.toBe(before));
    await userEvent.click(canvas.getByRole("button", { name: "Move With Arrows" }));
    await userEvent.click(canvas.getByRole("button", { name: "Move Left" }));
    await userEvent.click(canvas.getByRole("button", { name: "Zoom In" }));
    const portland = canvas.getByRole("button", { name: /Head Office/ });
    portland.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(document.activeElement).not.toBe(portland);
    await expect(document.activeElement?.getAttribute("data-marker")).toBeTruthy();
    await settled();
  },
});
