import { ChartFrame } from "@vera-ui/react";
import { YardBlock, YardMap } from "@vera-ui/shipping";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { landmarks, yard } from "./data";

const meta = preview.meta({
  title: "Shipping/Yard Map",
  component: YardMap,
  parameters: { layout: "padded" },
  args: { blocks: yard, landmarks },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="South Terminal Yard" footer="Counted every ten minutes">
      <YardMap blocks={yard} landmarks={landmarks} />
    </ChartFrame>
  ),
});

export const OpensABlock = meta.story({
  name: "Opens a Block",
  render: () => (
    <ChartFrame title="South Terminal Yard">
      <YardMap blocks={yard} landmarks={landmarks} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    const map = canvas.getByRole("group", { name: "South Terminal Yard" });
    map.focus();
    await userEvent.keyboard("{Home}{Enter}");
    await waitFor(() => expect(canvas.getByRole("group", { name: /Block A1/ })).toBeVisible());
    map.blur();
  },
});

export const OneBlock = meta.story({
  name: "One Block",
  render: () => (
    <ChartFrame title="Block B2">
      <YardBlock stacks={yard.find((each) => each.name === "B2")?.stacks ?? []} tiers={5} />
    </ChartFrame>
  ),
});
