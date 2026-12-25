import { DataTable, FilterBar, TableToolbar, useDataTable } from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { stepColumns, steps } from "./data-round-two";

const meta = preview.meta({
  title: "Data Table/Row Reorder",
  parameters: { layout: "padded" },
});

function Steps({ sorted = false }: { sorted?: boolean }) {
  const [rows, setRows] = useState(steps);
  const table = useDataTable({
    rows,
    columns: stepColumns,
    noun: ["step", "steps"],
    paging: "none",
    initialView: sorted ? { sort: [{ id: "days", desc: true }] } : {},
  });
  return (
    <DataTable
      table={table}
      label="Payroll Approval Steps"
      toolbar={<TableToolbar search={false} filters={<FilterBar />} />}
      onMoveRow={(move) => setRows([...move.rows])}
    />
  );
}
const names = () =>
  [...document.querySelectorAll("tbody [data-column=name]")].map((each) => each.textContent);

/**
 * For lists where order means something, such as approval steps. Drag the handle, or press it for
 * a menu with Move Up and Move Down, which is also the way for keyboards.
 */
export const Default = meta.story({
  render: () => <Steps />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Move Send Pay Slips" }));
    const menu = await within(document.body).findByRole("menu");
    await userEvent.click(within(menu).getByText("Move Up"));
    await waitFor(() => expect(names()[3]).toBe("Send Pay Slips"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(document.querySelector("[role=menu]")).toBeNull());
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Move Send Pay Slips" })).toHaveFocus(),
    );
  },
});

/** While rows are sorted, dragging would mean nothing. The handle says so and offers a way out. */
export const WhileSorted = meta.story({
  render: () => <Steps sorted />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Move Finance Approves" }));
    const menu = await within(document.body).findByRole("menu");
    await waitFor(() => expect(within(menu).getByText(/Rows are sorted/)).toBeVisible());
    await userEvent.click(within(menu).getByText("Show in Saved Order"));
    await waitFor(() => expect(names()[0]).toBe("Check the Figures"));
    await waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));
    await waitFor(() => expect(within(document.body).queryByRole("menu")).toBeNull());
  },
});
