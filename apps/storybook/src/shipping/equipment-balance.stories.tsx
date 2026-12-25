import { ChartFrame } from "@vera-ui/react";
import { EquipmentBalance } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { depots } from "./data";

const meta = preview.meta({
  title: "Shipping/Equipment Balance",
  component: EquipmentBalance,
  parameters: { layout: "padded" },
  args: { depots },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame
      title="Empties by Depot"
      help="Empties in the depot and on their way in, less the bookings of the next 14 days."
      footer="Next 14 days"
    >
      <EquipmentBalance depots={depots} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(
        "Los Angeles is 420 short on 40 ft High Cube containers. Houston has 540 to spare.",
      ),
    ).toBeVisible();
  },
});
