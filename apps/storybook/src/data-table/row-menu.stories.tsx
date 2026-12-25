import { Copy, PencilSimple, Trash } from "@phosphor-icons/react";
import {
  BulkActionBar,
  DataTable,
  FilterBar,
  type RowAction,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Invoice, invoiceColumns, invoices } from "./data";

const meta = preview.meta({
  title: "Data Table/Row Menu and Copy",
  parameters: { layout: "padded" },
});

const actions = (_: Invoice): RowAction<Invoice>[] => [
  { label: "Edit", icon: PencilSimple, primary: true },
  { label: "Duplicate", icon: Copy },
  { label: "Delete", icon: Trash, tone: "danger" },
];
function Example() {
  const table = useDataTable({
    rows: invoices.slice(0, 10),
    columns: invoiceColumns,
    noun: ["invoice", "invoices"],
    paging: "none",
    selectable: true,
    initialSelection: ["INV-2042", "INV-2043", "INV-2044"],
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      rowMenu
      rowActions={actions}
      toolbar={<TableToolbar searchPlaceholder="Search Invoices" filters={<FilterBar />} />}
      bulkActions={<BulkActionBar />}
    />
  );
}

/**
 * Right-click a row for its actions, to copy the cell or the row, or to show only rows like it. It
 * is a shortcut: everything in it has a button somewhere too.
 */
export const RightClick = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const row = canvas.getByRole("row", { name: /INV-2046/ });
    fireEvent.contextMenu(within(row).getAllByRole("cell")[2] as HTMLElement, {
      clientX: 480,
      clientY: 300,
    });
    const menu = await within(document.body).findByRole("menu");
    await waitFor(() => expect(within(menu).getByText("Copy Row With Headings")).toBeVisible());
    await waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));
  },
});

/** Ctrl C copies the chosen rows, ready to paste into Excel or an email. The copied rows flash. */
export const CopyRows = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const copied: string[] = [];
    const write = navigator.clipboard.write.bind(navigator.clipboard);
    navigator.clipboard.write = async (items) => {
      const text = await items[0]?.getType("text/plain");
      copied.push((await text?.text()) ?? "");
    };
    canvas.getByRole("checkbox", { name: "Select INV-2042" }).focus();
    await userEvent.keyboard("{Control>}c{/Control}");
    await waitFor(() => expect(copied[0]?.split("\n")).toHaveLength(3));
    await expect(copied[0]).toMatch(/^INV-2042\t/);
    navigator.clipboard.write = write;
    // The flash takes a moment to fade.
    await waitFor(() => expect(document.querySelector("tr.animate-flash")).toBeNull(), {
      timeout: 3000,
    });
  },
});
