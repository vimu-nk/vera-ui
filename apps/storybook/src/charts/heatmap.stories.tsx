import { ChartFrame, Heatmap } from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { gateHours, gateRows } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Heatmap",
  component: Heatmap,
  parameters: { layout: "padded" },
  args: { columns: gateHours, rows: gateRows },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Trucks at the Gate" footer="Average of the last 8 weeks">
      <Heatmap columns={gateHours} rows={gateRows} valueLabel="Trucks" />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/is highest at/).length).toBeGreaterThan(0);
  },
});

const usual = gateRows.map((row) => row.values.map((_, h) => 34 + ((h * 13) % 40)));
export const Diverging = meta.story({
  name: "Above and Below",
  render: () => (
    <ChartFrame title="Trucks Compared With Last Year">
      <Heatmap
        columns={gateHours}
        rows={gateRows.map((row, d) => ({
          label: row.label,
          values: row.values.map((value, h) =>
            value === null ? null : value - (usual[d]?.[h] as number),
          ),
        }))}
        valueLabel="Trucks"
        scale="diverging"
        format={{ signed: true }}
      />
    </ChartFrame>
  ),
});

const students = [
  { id: "48213", points: [7, 4, 9] },
  { id: "51877", points: [9, 8, null] },
].map(({ id, points }) => ({
  id,
  label: "Neil Parker",
  description: `ID ${id}`,
  values: points.map((each) => (each === null ? null : each / 10)),
  texts: points.map((each) => (each === null ? "Absent" : `${each} of 10`)),
}));

function Picked() {
  const [row, setRow] = useState<string | null>(null);
  return (
    <>
      <Heatmap
        label="Points by Question"
        columns={["Question 1", "Question 2", "Question 3"]}
        rows={students}
        valueLabel="Points"
        format={{ type: "percent" }}
        selectedRow={row}
        onRowSelect={setRow}
      />
      <p className="mt-4 type-body-01">{row ? `Answers of ID ${row}` : "Choose a student."}</p>
    </>
  );
}
/** Two people with one name, their points in place of the share, and a row to open. */
export const PickARow = meta.story({
  render: () => <Picked />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Neil Parker.*51877/ }));
    await expect(canvas.getByText("Answers of ID 51877")).toBeVisible();
    const [first, second] = canvas.getAllByRole("button", { name: /Neil Parker/ });
    await expect(first).toHaveAttribute("aria-pressed", "false");
    await expect(second).toHaveAttribute("aria-pressed", "true");
    const table = within(canvas.getByRole("table"));
    await expect(
      table.getByRole("rowheader", { name: "Neil Parker, ID 48213" }),
    ).toBeInTheDocument();
    await expect(table.getByRole("cell", { name: "7 of 10" })).toBeInTheDocument();
    await expect(table.getByRole("cell", { name: "Absent" })).toBeInTheDocument();
  },
});

/**
 * On a phone the chart stays inside the page. The table for screen readers beside it has long names,
 * and takes no room.
 */
export const OnAPhone = meta.story({
  globals: { viewport: { value: "mobile2" } },
  render: () => (
    <Heatmap
      label="Answers by Question"
      columns={["Question 1", "Question 2", "Question 3", "Question 4", "Question 5", "Question 6"]}
      rows={[{ label: "Neil Parker", values: [7, 4, 9, 6, 8, 5] }]}
      valueLabel="Points"
    />
  ),
  play: async ({ canvas }) => {
    const page = document.documentElement;
    await expect(canvas.getByRole("table")).toBeInTheDocument();
    await expect(page.scrollWidth).toBe(page.clientWidth);
  },
});
