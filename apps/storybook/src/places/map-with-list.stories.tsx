import { MapWithList } from "@vera-ui/maps";
import { KeyValueList } from "@vera-ui/react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { fleet, sites, towns, trips } from "./data-maps";
import { northeast } from "./data-northeast";

const meta = preview.meta({
  title: "Projects, People and Places/Map with List",
  component: MapWithList,
  parameters: { layout: "padded" },
});

/**
 * Point at a row and its marker lights up. Press one and it opens in the list, while the map
 * brings it into view. The list can hold only what the map shows, so moving the map is a filter.
 */
export const Sites = meta.story({
  render: () => (
    <MapWithList
      label="Our Sites"
      noun="Sites"
      places={sites}
      names={towns}
      land={northeast}
      searchText={(site) => `${site.manager} ${site.area}`}
      renderEnd={(site) => site.people}
      renderDetails={(site) => (
        <KeyValueList
          layout="beside"
          items={[
            { label: "Manager", value: site.manager },
            { label: "People", value: site.people },
            { label: "Area", value: site.area },
          ]}
        />
      )}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = await canvas.findByRole("list", { name: "Sites" });
    await userEvent.click(within(list).getByRole("button", { name: /Albany Office/ }));
    await waitFor(() => expect(within(list).getByText("Nathan Rutherford")).toBeVisible(), {
      timeout: 3000,
    });
    const marker = canvasElement.querySelector('[data-marker="albany"]');
    await waitFor(() =>
      expect(marker ?? canvasElement.querySelector('[data-marker="albany"]')).toHaveAttribute(
        "aria-pressed",
        "true",
      ),
    );
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search Sites" }), "francis");
    await waitFor(() => expect(within(list).getAllByRole("button")).toHaveLength(1));
    await userEvent.clear(canvas.getByRole("searchbox", { name: "Search Sites" }));
    await waitFor(() => expect(within(list).getAllByRole("button")).toHaveLength(sites.length));
    await settled();
  },
});

/** The same for things that move, with the ways they take. */
export const Fleet = meta.story({
  render: () => (
    <MapWithList
      label="Fleet Right Now"
      noun="Vehicles"
      places={fleet}
      routes={trips}
      names={towns}
      land={northeast}
      defaultSelected="t2"
      searchText={(truck) => truck.driver}
      renderEnd={(truck) => `${truck.speed} km/h`}
      renderDetails={(truck) => (
        <KeyValueList
          layout="beside"
          items={[
            { label: "Driver", value: truck.driver },
            { label: "Load", value: truck.load },
          ]}
        />
      )}
    />
  ),
});

/** When nothing fits, the list says why and offers the way back. */
export const NothingFound = meta.story({
  render: () => (
    <MapWithList
      label="Our Sites"
      noun="Sites"
      places={sites}
      names={towns}
      land={northeast}
      height={420}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByRole("searchbox", { name: "Search Sites" }), "Oslo");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Show All Sites" })).toBeVisible(),
    );
    await settled();
  },
});
