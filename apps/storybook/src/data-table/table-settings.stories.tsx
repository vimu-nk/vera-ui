import { DataTable, TableSettings, TableToolbar, useDataTable } from "@vera-ui/react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { invoices, wideInvoiceColumns } from "./data";

const meta = preview.meta({
  title: "Data Table/Table Settings",
  component: TableSettings,
  parameters: { layout: "padded" },
});

function Example() {
  const table = useDataTable({
    rows: invoices.slice(0, 14),
    columns: wideInvoiceColumns,
    noun: ["invoice", "invoices"],
    paging: "none",
    initialView: { hidden: ["city", "tags", "sentAt", "note"], pinned: { start: ["id"], end: [] } },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar searchPlaceholder="Search Invoices">
          <TableSettings />
        </TableToolbar>
      }
    />
  );
}
/** Check columns, drag them into order, choose a row height. Reset puts it all back. */
export const Default = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Table Settings" }));
    const panel = await page.findByRole("dialog", { name: "Table Settings" });
    await waitFor(() => expect(panel).toBeVisible());
    await userEvent.click(within(panel).getByRole("checkbox", { name: "City" }));
    await expect(await canvas.findByRole("columnheader", { name: /City/ })).toBeVisible();
    await userEvent.click(within(panel).getByRole("radio", { name: "Compact" }));
    await userEvent.click(within(panel).getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(canvas.queryByRole("columnheader", { name: /City/ })).toBeNull());
  },
});
