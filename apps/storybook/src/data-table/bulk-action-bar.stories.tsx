import { Archive, PaperPlaneTilt, Trash, UserSwitch } from "@phosphor-icons/react";
import {
  BulkActionBar,
  DataTable,
  type DataTableColumn,
  FilterBar,
  type TableAction,
  type TableSelection,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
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

function Example({
  columns = invoiceColumns,
  toolbar = false,
}: {
  columns?: DataTableColumn<Invoice>[];
  toolbar?: boolean;
}) {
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
      toolbar={
        toolbar && <TableToolbar searchPlaceholder="Search Invoices" filters={<FilterBar />} />
      }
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

/** It takes the place of the toolbar, so the rows stay where they are and the filters in sight. */
export const InTheToolbar = meta.story({
  render: () => <Example toolbar />,
  play: async ({ canvas }) => {
    const row = canvas.getByRole("row", { name: /INV-2043/ });
    const search = canvas.getByRole("searchbox", { name: "Search Invoices" });
    const before = row.getBoundingClientRect().top;
    await userEvent.click(within(row).getByRole("checkbox"));
    const bar = await canvas.findByRole("region", { name: "Selected Rows" });
    await expect(row.getBoundingClientRect().top).toBe(before);
    await expect(search.closest("[inert]")).not.toBeNull();
    // As much room above the filters as below them.
    const filter = canvas.getByRole("button", { name: "Add Filter" }).getBoundingClientRect();
    const head = canvas.getAllByRole("columnheader")[0]?.getBoundingClientRect().top ?? 0;
    const above =
      filter.top - (bar.offsetHeight + (bar.parentElement?.getBoundingClientRect().top ?? 0));
    await expect(Math.abs(above - (head - filter.bottom))).toBeLessThanOrEqual(1);
    await userEvent.click(within(bar).getByRole("button", { name: "Clear Selection" }));
    await waitFor(() => expect(search.closest("[inert]")).toBeNull());
    await userEvent.click(within(row).getByRole("checkbox"));
    await waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));
  },
});

/** The copy button says how many rows it took, and the rows flash. */
export const Copied = meta.story({
  render: () => <Example toolbar />,
  play: async ({ canvas }) => {
    const write = spyOn(navigator.clipboard, "write").mockResolvedValue();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select INV-2042" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select INV-2043" }));
    const copy = await canvas.findByRole("button", { name: "Copy Rows" });
    await userEvent.click(copy);
    await waitFor(() => expect(within(document.body).getByText("2 Invoices Copied")).toBeVisible());
    await expect(document.querySelectorAll("tr.animate-flash")).toHaveLength(2);
    write.mockRejectedValue(new Error("Blocked"));
    await userEvent.click(copy);
    await waitFor(() => expect(within(document.body).getByText("Copy Failed")).toBeVisible());
    write.mockRestore();
    await userEvent.unhover(copy);
    await waitFor(() => expect(within(document.body).queryByText("Copy Failed")).toBeNull(), {
      timeout: 4000,
    });
    await waitFor(() => expect(document.querySelector("tr.animate-flash")).toBeNull(), {
      timeout: 3000,
    });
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
