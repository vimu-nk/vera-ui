import { ChartFrame } from "@vera-ui/react";
import { BayPlan, containerKind, readSlot, writeSlot } from "@vera-ui/shipping";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { bayContainers, deck, hold, ports } from "./data";

const bay = { bay: 14, deck, hold, containers: bayContainers(14), ports } as const;
const meta = preview.meta({
  title: "Shipping/Bay Plan",
  component: BayPlan,
  parameters: { layout: "padded" },
  args: bay,
});

export const Default = meta.story({
  render: () => (
    <ChartFrame
      title="Bay 14"
      help="Seen from the stern, so port is on the left. Every box is one container in its slot."
      footer="Stowage plan, December 22, 2026"
    >
      <BayPlan {...bay} stackLimits={{ deck: 90, hold: 190 }} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    const weight = canvas.getByRole("radio", { name: "Weight" });
    await userEvent.click(weight);
    await waitFor(() => expect(weight).toBeChecked());
    await userEvent.click(canvas.getByRole("radio", { name: "Port" }));
    // Pressing a heavy stack shows it in the plan, pressing it again lets go.
    const look = canvas.getByRole("region", { name: "Needs a Look" });
    const stack = within(look).getAllByRole("button")[0] as HTMLElement;
    await userEvent.click(stack);
    await expect(stack).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(stack);
    await expect(stack).toHaveAttribute("aria-pressed", "false");
    // "0140882" is bay 14, row 08, tier 82, and people read it with dashes.
    const slot = readSlot("0140882");
    await expect(slot).toMatchObject({ bay: 14, row: "08", tier: 82 });
    await expect(writeSlot(slot)).toBe("14-08-82");
    await expect(readSlot("14-08-82")).toEqual(slot);
    await expect(containerKind("45R1")).toBe("Reefer");
  },
});

export const ByWeight = meta.story({
  name: "By Weight",
  render: () => (
    <ChartFrame title="Bay 14 by Weight" footer="Heavy containers belong at the bottom">
      <BayPlan {...bay} defaultColorBy="weight" stackLimits={{ deck: 90, hold: 190 }} />
    </ChartFrame>
  ),
});

export const Moves = meta.story({
  name: "Moves in This Port",
  render: () => (
    <ChartFrame title="Bay 14 in Los Angeles">
      <BayPlan {...bay} defaultColorBy="move" />
    </ChartFrame>
  ),
});
