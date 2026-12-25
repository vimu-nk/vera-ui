import { PaperPlaneTilt, PencilSimple, Trash } from "@phosphor-icons/react";
import { BulkActionBar, DataTable, FilterBar, TableToolbar, useDataTable } from "@vera-ui/react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Invoice, invoices, wideInvoiceColumns } from "./data";

const meta = preview.meta({
  title: "Data Table/Phone Layout",
  parameters: { layout: "fullscreen" },
});

function Example({ phone }: { phone: "cards" | "scroll" }) {
  const table = useDataTable({
    rows: invoices,
    columns: wideInvoiceColumns,
    noun: ["invoice", "invoices"],
    selectable: true,
    pageSizes: [10, 25],
    initialView: { pageSize: 10 },
  });
  return (
    <div className="mx-auto w-full max-w-[24.5rem] p-3">
      <DataTable
        table={table}
        label="Invoices"
        phone={phone}
        rowActions={() => [
          { label: "Edit", icon: PencilSimple },
          { label: "Delete", icon: Trash, tone: "danger" },
        ]}
        toolbar={
          <TableToolbar
            searchPlaceholder="Search Invoices"
            quickFilter="status"
            filters={<FilterBar />}
          />
        }
        bulkActions={
          <BulkActionBar<Invoice>
            actions={[{ label: "Remind", icon: PaperPlaneTilt, primary: true }]}
          />
        }
      />
    </div>
  );
}
/** Each row becomes a card: name, status and amount first, the rest one tap away. */
export const Cards = meta.story({
  render: () => <Example phone="cards" />,
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.queryByRole("table")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Show More of INV-2041" }));
    await waitFor(() => expect(canvas.getAllByText("City")[0]).toBeVisible());
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select INV-2041" }));
    await waitFor(() =>
      expect(canvas.getByRole("region", { name: "Selected Rows" })).toBeVisible(),
    );
  },
});

/** For comparing numbers across rows: it stays a table, and the first column stays put. */
export const Scrolling = meta.story({
  render: () => <Example phone="scroll" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("table")).toBeVisible();
  },
});
