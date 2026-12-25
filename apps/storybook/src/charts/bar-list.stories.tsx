import { BarList } from "@vera-ui/react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { spending, USD } from "./data";

const items = spending.map((row) => ({ label: row.department, value: row.spent }));
const meta = preview.meta({
  title: "Charts and Metrics/Bar List",
  component: BarList,
  parameters: { layout: "padded" },
  args: {
    label: "Spending by Department",
    items,
    format: { ...USD, compact: true },
    className: "max-w-lg",
  },
});

export const Default = meta.story({});

export const ShowAll = meta.story({
  name: "Top Four, Then All",
  args: { limit: 4, showShare: true },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
    await userEvent.click(canvas.getByRole("button", { name: "Show All 6" }));
    await expect(canvas.getAllByRole("listitem")).toHaveLength(6);
  },
});

export const Clickable = meta.story({
  name: "Rows That Open",
  args: {
    onSelect: fn(),
    items: items.map((item) => ({ ...item, description: "4 cost centers" })),
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Vehicle Maintenance/ }));
    await expect(args.onSelect).toHaveBeenCalledOnce();
  },
});
