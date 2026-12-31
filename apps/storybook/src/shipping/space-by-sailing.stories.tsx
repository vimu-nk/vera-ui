import { ChartFrame } from "@vera-ui/react";
import { SpaceBySailing } from "@vera-ui/shipping";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { space } from "./data";

const meta = preview.meta({
  title: "Shipping/Space by Sailing",
  component: SpaceBySailing,
  parameters: { layout: "padded" },
  args: { sailings: space },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Space on the Next Sailings" footer="TEU, sold of what each share may sell">
      <SpaceBySailing sailings={space} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(
        "Feeder on Vera Meridian, 614W is 15 TEU over its share. Spot on Vera Horizon, 612W is sold out.",
      ),
    ).toBeVisible();
    await expect(canvas.getByText("15 Over")).toBeVisible();
    await expect(canvas.getByText("Sold Out")).toBeVisible();
  },
});

const open = fn();
export const OpensAShare = meta.story({
  name: "Opens a Share",
  render: () => (
    <ChartFrame title="Space on the Next Sailings">
      <SpaceBySailing sailings={space.slice(0, 1)} onSelect={open} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getAllByRole("group", { name: /Space on/ }).at(-1) as HTMLElement;
    list.focus();
    await userEvent.keyboard("{Home}{ArrowDown}{Enter}");
    await expect(open).toHaveBeenCalledWith(space[0], space[0]?.shares[1]);
    list.blur();
  },
});

export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <ChartFrame title="Space on the Next Sailings">
        <SpaceBySailing sailings={space} />
      </ChartFrame>
    </div>
  ),
});
