import { Button } from "@vera-ui/react";
import { VesselMap } from "@vera-ui/shipping/map";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { fleetPorts, seas, vessels } from "./data-fleet";

const meta = preview.meta({
  title: "Shipping/Vessel Map",
  component: VesselMap,
  parameters: { layout: "padded" },
  args: { label: "Fleet Right Now", vessels, ports: fleetPorts },
});

/** Choose a vessel to see the way she came, solid, and the way ahead, dotted. */
export const Overview = meta.story({
  render: () => (
    <VesselMap
      label="Fleet Right Now"
      vessels={vessels}
      ports={fleetPorts}
      names={seas}
      defaultSelected="horizon"
      renderDetails={() => (
        <Button variant="secondary" size="sm">
          Open Voyage
        </Button>
      )}
    />
  ),
});

export const MapAlone = meta.story({
  name: "Map Alone",
  render: () => (
    <VesselMap
      label="Fleet Right Now"
      vessels={vessels}
      ports={fleetPorts}
      names={seas}
      list={false}
      height={520}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: /^Vera Aurora/ }));
    await waitFor(() => expect(canvas.getByRole("region", { name: "Vera Aurora" })).toBeVisible(), {
      timeout: 4000,
    });
    await settled();
  },
});

/** A position from hours ago looks just like a new one, so it turns gray and says its age. */
export const OldPosition = meta.story({
  name: "Old Position",
  render: () => (
    <VesselMap
      label="Fleet Right Now"
      vessels={vessels}
      ports={fleetPorts}
      names={seas}
      defaultSelected="tide"
    />
  ),
});

export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <VesselMap label="Fleet Right Now" vessels={vessels} ports={fleetPorts} names={seas} />
    </div>
  ),
});
