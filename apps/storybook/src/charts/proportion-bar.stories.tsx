import { ProportionBar } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Charts and Metrics/Proportion Bar",
  component: ProportionBar,
  parameters: { layout: "padded" },
  args: {
    label: "Headcount by Contract",
    parts: [
      { label: "Permanent", value: 842 },
      { label: "Temporary", value: 214 },
      { label: "Casual", value: 126 },
      { label: "Interns", value: 58 },
    ],
    className: "max-w-xl",
  },
});

export const Default = meta.story({});

export const WithRoomLeft = meta.story({
  name: "With Room Left",
  args: {
    label: "Vehicle Bays",
    total: 40,
    parts: [
      { label: "Loading", value: 18 },
      { label: "Repair", value: 7 },
      { label: "Booked", value: 6 },
    ],
    show: "value",
    size: "lg",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Free")).toBeVisible();
    await expect(canvas.getByText("9")).toBeVisible();
  },
});

export const Meanings = meta.story({
  name: "Parts With a Meaning",
  args: {
    label: "Exam Results",
    parts: [
      { label: "Passed", value: 212, color: "success" },
      { label: "Resit", value: 31, color: "warning" },
      { label: "Failed", value: 13, color: "danger" },
    ],
  },
});
