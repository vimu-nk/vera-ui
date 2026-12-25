import { Plus } from "@phosphor-icons/react";
import {
  Button,
  DataTable,
  ExportMenu,
  FilterBar,
  Icon,
  TableSettings,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { invoiceColumns, invoices } from "./data";

const meta = preview.meta({
  title: "Data Table/Table Toolbar",
  component: TableToolbar,
  parameters: { layout: "padded" },
});

function Example() {
  const table = useDataTable({
    rows: invoices,
    columns: invoiceColumns,
    noun: ["invoice", "invoices"],
    initialView: { pageSize: 10 },
    pageSizes: [10, 25, 50],
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar
          searchPlaceholder="Search Invoices"
          searchShortcut={["/"]}
          quickFilter="status"
          filters={<FilterBar />}
        >
          <TableSettings />
          <ExportMenu />
          <Button startIcon={<Icon icon={Plus} />}>New Invoice</Button>
        </TableToolbar>
      }
    />
  );
}
/** Search looks through every column and marks what it found. The counts follow along. */
export const Default = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("searchbox"), "hotels");
    await waitFor(() => expect(canvas.queryByText("Lansdowne Tea Traders")).toBeNull());
    await expect(document.querySelector("tbody mark")).toHaveTextContent("Hotels");
    await userEvent.click(canvas.getByRole("radio", { name: /Paid/ }));
    await waitFor(() => expect(canvas.queryByText("Draft", { selector: "td *" })).toBeNull());
  },
});

/** When nothing matches, it names the filter that hides the most and offers to drop only that. */
export const NothingMatches = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: /Draft/ }));
    await userEvent.type(canvas.getByRole("searchbox"), "zebra");
    const button = await canvas.findByRole("button", { name: "Clear Search" });
    await expect(canvas.getByText(/Most are hidden by the search/)).toBeVisible();
    await userEvent.click(button);
    await waitFor(() => expect(canvas.getAllByRole("rowheader").length).toBeGreaterThan(3));
  },
});
