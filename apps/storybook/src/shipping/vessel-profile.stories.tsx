import { ChartFrame } from "@vera-ui/react";
import { BayPlan, VesselProfile } from "@vera-ui/shipping";
import { useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { bayContainers, bayShape, ports, structures, vesselBays } from "./data";

const vessel = { bays: vesselBays, structures, ports } as const;
const meta = preview.meta({
  title: "Shipping/Vessel Profile",
  component: VesselProfile,
  parameters: { layout: "padded" },
  args: vessel,
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Vera Horizon, Voyage 612W" footer="Leaving Los Angeles">
      <VesselProfile {...vessel} draft={{ forward: 12.8, aft: 13.4, limit: 14.5 }} />
    </ChartFrame>
  ),
});

function WithBay() {
  const [bay, setBay] = useState(26);
  return (
    <div className="flex flex-col gap-6">
      <ChartFrame title="Vera Horizon, Voyage 612W">
        <VesselProfile {...vessel} selected={bay} onSelect={(each) => setBay(each.bay)} />
      </ChartFrame>
      <ChartFrame title={`Bay ${String(bay).padStart(2, "0")}`}>
        <BayPlan bay={bay} {...bayShape(bay)} ports={ports} containers={bayContainers(bay)} />
      </ChartFrame>
    </div>
  );
}
export const OpensABay = meta.story({
  name: "Opens a Bay",
  render: () => <WithBay />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Bay 26" })).toBeVisible();
    const ship = canvas.getAllByRole("group", { name: /Vera Horizon/ }).at(-1) as HTMLElement;
    ship.focus();
    await userEvent.keyboard("{Home}{Enter}");
    await waitFor(() =>
      expect(canvas.queryByRole("heading", { name: "Bay 26" })).not.toBeInTheDocument(),
    );
    ship.blur();
  },
});
