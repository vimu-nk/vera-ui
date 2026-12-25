import {
  DataTable,
  FilterBar,
  type SavedView,
  SavedViews,
  TableSettings,
  TableToolbar,
  useDataTable,
  useSavedViews,
} from "@vera-ui/react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { invoiceColumns, invoices } from "./data";

const meta = preview.meta({
  title: "Data Table/Saved Views",
  component: SavedViews,
  parameters: { layout: "padded" },
});

const start: SavedView[] = [
  {
    id: "chase",
    name: "To Chase Today",
    view: {
      filters: [{ column: "status", operator: "any-of", value: ["overdue"] }],
      sort: [{ id: "amount", desc: true }],
    },
  },
  {
    id: "large",
    name: "Large and Unpaid",
    shared: true,
    locked: true,
    view: {
      filters: [
        { column: "amount", operator: "at-least", value: 300_000 },
        { column: "status", operator: "none-of", value: ["paid"] },
      ],
    },
  },
];

function Example({ first = null }: { first?: string | null }) {
  const saved = useSavedViews({ initial: start, defaultId: first });
  const table = useDataTable({
    rows: invoices,
    columns: invoiceColumns,
    noun: ["invoice", "invoices"],
    pageSizes: [10, 25, 50],
    initialView: { pageSize: 10 },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar
          start={<SavedViews saved={saved} canShare />}
          searchPlaceholder="Search Invoices"
          filters={<FilterBar />}
        >
          <TableSettings />
        </TableToolbar>
      }
    />
  );
}

/** One press brings back filters, sorting and columns together. */
export const Default = meta.story({
  render: () => <Example />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "All Invoices" }));
    await userEvent.click(await page.findByRole("menuitem", { name: /To Chase Today/ }));
    await waitFor(() => expect(canvas.queryByText("Paid")).toBeNull());
    await expect(canvas.getByRole("button", { name: "To Chase Today" })).toBeVisible();
    // Changing anything says so on the button.
    await userEvent.click(canvas.getByRole("button", { name: "Due Date" }));
    await expect(
      await canvas.findByRole("button", { name: /To Chase Today\s*, Changed/ }),
    ).toBeVisible();
  },
});

/** Keeps what is on screen under a new name. */
export const SaveANewView = meta.story({
  render: () => <Example first="chase" />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Customer" }));
    await userEvent.click(canvas.getByRole("button", { name: /To Chase Today/ }));
    await userEvent.click(await page.findByRole("menuitem", { name: /Save as New View/ }));
    const dialog = await page.findByRole("dialog");
    await userEvent.type(within(dialog).getByRole("textbox", { name: "Name" }), "To Chase Today");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save View" }));
    await waitFor(() =>
      expect(within(dialog).getByText("You already have a view with this name.")).toBeVisible(),
    );
    await userEvent.type(within(dialog).getByRole("textbox", { name: "Name" }), " by Customer");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save View" }));
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByRole("button", { name: "To Chase Today by Customer" })).toBeVisible();
  },
});
