import { Container, DonutChart } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { spending, USD } from "./data";

const meta = preview.meta({
  title: "Charts and Metrics/Donut Chart",
  component: DonutChart,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <Container className="max-w-4xl">
        <Story />
      </Container>
    ),
  ],
  args: {
    label: "Headcount by Contract",
    totalLabel: "People",
    slices: [
      { label: "Permanent", value: 842 },
      { label: "Temporary", value: 214 },
      { label: "Casual", value: 126 },
      { label: "Interns", value: 58 },
    ],
  },
});

export const Default = meta.story({});

export const Other = meta.story({
  name: "Small Slices Become Other",
  args: {
    label: "Spending by Department",
    totalLabel: "Spent",
    limit: 4,
    format: { ...USD, compact: true },
    slices: spending.map((row) => ({ label: row.department, value: row.spent })),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Other")).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
  },
});
