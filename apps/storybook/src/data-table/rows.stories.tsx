import { Copy, DownloadSimple, PaperPlaneTilt, PencilSimple, Trash } from "@phosphor-icons/react";
import {
  DataTable,
  type DataTableColumn,
  KeyValueList,
  type RowAction,
  useDataTable,
} from "@vera-ui/react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Invoice, invoiceColumns, invoices } from "./data";
import { slotColumns, slots } from "./data-round-two";

const meta = preview.meta({
  title: "Data Table/Rows",
  parameters: { layout: "padded" },
});
const rows = invoices.slice(0, 8);
const noun = ["invoice", "invoices"] as const;

const edit = fn();
const actionsFor = (row: Invoice): RowAction<Invoice>[] => [
  { label: "Edit", icon: PencilSimple, primary: true, onClick: edit },
  ...(row.status === "overdue"
    ? [{ label: "Send Reminder", icon: PaperPlaneTilt, primary: true }]
    : []),
  { label: "Duplicate", icon: Copy },
  { label: "Download PDF", icon: DownloadSimple, href: `/invoices/${row.id}.pdf` },
  { label: "Delete", icon: Trash, tone: "danger" },
];
function Actions({ show }: { show?: "always" | "hover" }) {
  const table = useDataTable({ rows, columns: invoiceColumns, noun, paging: "none" });
  return <DataTable table={table} label="Invoices" rowActions={actionsFor} showRowActions={show} />;
}
/** Two main actions at most and the rest in the menu, on the row the pointer or keyboard is on. A touch screen always shows them. */
export const RowActions = meta.story({
  render: () => <Actions />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Edit INV-2042" });
    const actions = button.parentElement as HTMLElement;
    if (!window.matchMedia("(pointer: coarse)").matches) {
      await expect(getComputedStyle(actions).opacity).toBe("0");
      // The keyboard brings them up, like the pointer does.
      button.focus({ focusVisible: true } as FocusOptions);
      await waitFor(() => expect(getComputedStyle(actions).opacity).toBe("1"));
    }
    await userEvent.click(button);
    await expect(edit.mock.lastCall?.[0]).toMatchObject({ id: "INV-2042" });
    await userEvent.click(canvas.getByRole("button", { name: "Actions for INV-2042" }));
    const menu = await within(document.body).findByRole("menu");
    await waitFor(() => expect(within(menu).getByText("Delete")).toBeVisible());
  },
});

/** For a table with few rows, or one where the actions are the whole point. */
export const ActionsAlways = meta.story({
  render: () => <Actions show="always" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions for INV-2042" }));
    const menu = await within(document.body).findByRole("menu");
    await waitFor(() => expect(within(menu).getByText("Delete")).toBeVisible());
  },
});

function Details() {
  const table = useDataTable({ rows, columns: invoiceColumns, noun, paging: "none" });
  return (
    <DataTable
      table={table}
      label="Invoices"
      renderDetail={(row) => (
        <KeyValueList
          columns={3}
          items={[
            { label: "City", value: row.city },
            { label: "Tags", value: row.tags.join(", ") || null },
            { label: "Note", value: row.note || null },
          ]}
        />
      )}
    />
  );
}
/** The arrow unfolds what does not need a column of its own. Several can be open to compare. */
export const ExpandableRows = meta.story({
  render: () => <Details />,
  play: async ({ canvas }) => {
    const arrow = canvas.getByRole("button", { name: "Details of INV-2042" });
    await userEvent.click(arrow);
    await expect(arrow).toHaveAttribute("aria-expanded", "true");
    await waitFor(() =>
      expect(canvas.getByRole("region", { name: "Details of INV-2042" })).toBeVisible(),
    );
  },
});

const summed: DataTableColumn<Invoice>[] = invoiceColumns.map((column) =>
  column.id === "owner" ? { ...column, summary: "count" } : column,
);
function Summary() {
  const table = useDataTable({
    rows: invoices,
    columns: summed,
    noun,
    pageSizes: [10, 25],
    initialView: { pageSize: 10 },
  });
  return <DataTable table={table} label="Invoices" />;
}
/** The first cell says what the totals cover: every matching row, not only this page. */
export const SummaryRow = meta.story({
  render: () => <Summary />,
  play: async ({ canvas }) => {
    const total = invoices.reduce((sum, row) => sum + row.amount, 0);
    await expect(canvas.getByRole("rowheader", { name: "86 invoices" })).toBeVisible();
    await expect(document.querySelector("tfoot")).toHaveTextContent(total.toLocaleString("en-US"));
  },
});

const mixed: DataTableColumn<Invoice>[] = invoiceColumns.map((column) =>
  column.id === "amount"
    ? { ...column, currency: (row) => (row.city === "Baltimore" ? "EUR" : "USD") }
    : column,
);
function Mixed() {
  const table = useDataTable({ rows: invoices.slice(0, 20), columns: mixed, noun, paging: "none" });
  return <DataTable table={table} label="Invoices" />;
}
/** Euros and dollars are never added together. It says so instead of showing a wrong number. */
export const MixedCurrencies = meta.story({
  render: () => <Mixed />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Mixed Currencies")).toBeVisible();
  },
});

function Slots() {
  const table = useDataTable({
    rows: slots,
    columns: slotColumns,
    noun: ["slot", "slots"],
    paging: "none",
    selectable: (row) => row.left > 0,
    selectionMode: "one",
    initialSelection: ["s1"],
  });
  return <DataTable table={table} label="Delivery Slots" />;
}
/** Circles instead of checkboxes, when only one row can be chosen. Full slots cannot be. */
export const SingleChoice = meta.story({
  render: () => <Slots />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Select 1:00 PM to 3:00 PM" }));
    await expect(
      canvas.getByRole("radio", { name: "Select 8:00 AM to 10:00 AM" }),
    ).not.toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Select 10:00 AM to 12:00 PM" })).toBeDisabled();
  },
});
