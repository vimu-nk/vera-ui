import { Archive, PaperPlaneTilt, Trash, UserSwitch } from "@phosphor-icons/react";
import {
  BulkActionBar,
  DataTable,
  type DataTableColumn,
  type TableAction,
  type TableSelection,
  useDataTable,
} from "@vera-ui/react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Invoice, invoiceColumns, invoices } from "./data";

const meta = preview.meta({
  title: "Data Table/Bulk Action Bar",
  parameters: { layout: "padded" },
});

const send = fn();
const actions: TableAction<TableSelection<Invoice>>[] = [
  {
    label: "Send Reminder",
    icon: PaperPlaneTilt,
    primary: true,
    onClick: (rows) => send(rows.ids),
  },
  { label: "Change Owner", icon: UserSwitch },
  { label: "Archive", icon: Archive },
  { label: "Delete", icon: Trash, tone: "danger" },
];

function Example({ columns = invoiceColumns }: { columns?: DataTableColumn<Invoice>[] }) {
  const table = useDataTable({
    rows: invoices,
    columns,
    noun: ["invoice", "invoices"],
    // Drafts have not gone to anyone, so there is nothing to remind them about.
    selectable: (row) => row.status !== "draft",
    pageSizes: [10, 25],
    initialView: { pageSize: 10 },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      bulkActions={<BulkActionBar<Invoice> actions={actions} />}
    />
  );
}

/** How many, what they add up to, and what can be done with them. Shift takes a whole range. */
export const Default = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const user = userEvent.setup();
    const boxes = canvas
      .getAllByRole("checkbox")
      .slice(1)
      .filter(
        (box) => box.getAttribute("aria-disabled") !== "true" && !box.hasAttribute("data-disabled"),
      );
    if (!boxes[0] || !boxes[3]) throw new Error("no rows");
    await user.click(boxes[0]);
    await user.keyboard("{Shift>}");
    await user.click(boxes[3]);
    await user.keyboard("{/Shift}");
    const bar = within(await canvas.findByRole("region", { name: "Selected Rows" }));
    // The bar fades in.
    await waitFor(() => expect(bar.getByText("4")).toBeVisible());
    await expect(bar.getByRole("button", { name: /Total Amount/ })).toBeVisible();
    await user.click(bar.getByRole("button", { name: "Send Reminder" }));
    await expect(send.mock.lastCall?.[0]).toHaveLength(4);
  },
});

/** Choosing a full page offers the rest of the rows too. */
export const EveryRow = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select All on This Page" }));
    await userEvent.click(await canvas.findByRole("button", { name: /^Select All \d+$/ }));
    await waitFor(() => expect(canvas.queryByRole("button", { name: /Select All \d/ })).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Clear Selection" }));
    await waitFor(() => expect(canvas.queryByRole("region", { name: "Selected Rows" })).toBeNull());
  },
});

/** Totals, averages and extremes for the rows people chose. */
export const Totals = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select All on This Page" }));
    await userEvent.click(await canvas.findByRole("button", { name: /Total Amount/ }));
    const panel = await within(document.body).findByRole("dialog");
    await waitFor(() => expect(within(panel).getByText("Average")).toBeVisible());
  },
});
