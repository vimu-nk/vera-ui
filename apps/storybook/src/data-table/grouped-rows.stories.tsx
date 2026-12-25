import {
  DataTable,
  type DataTableColumn,
  type DataTableOptions,
  type DataTableServer,
  FilterBar,
  GroupBy,
  TableFooter,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { useMemo, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Invoice, invoiceColumns, invoices, makeInvoices } from "./data";
import { type PayEntry, staff, staffColumns } from "./data-round-two";

const meta = preview.meta({
  title: "Data Table/Grouped Rows",
  component: GroupBy,
  parameters: { layout: "padded" },
});

// Net pay by department needs no headings above the columns here.
const payColumns: DataTableColumn<PayEntry>[] = staffColumns
  .filter((column) => !["tax", "pension"].includes(column.id))
  .map((column) => ({ ...column, headerGroup: undefined }));

function Payroll(options: Partial<DataTableOptions<PayEntry>>) {
  const table = useDataTable({
    rows: staff,
    columns: payColumns,
    noun: ["person", "people"],
    paging: "none",
    selectable: true,
    initialView: { groupBy: ["department"] },
    ...options,
  });
  return (
    <DataTable
      table={table}
      label="December Payroll"
      toolbar={
        <TableToolbar searchPlaceholder="Search People">
          <GroupBy />
        </TableToolbar>
      }
      footer={<TableFooter />}
    />
  );
}

/**
 * Each group has a heading with its count and its subtotals, right under the columns they add up.
 * The heading opens and closes the group, and its checkbox takes everyone in it.
 */
export const Default = meta.story({
  render: () => <Payroll />,
  play: async ({ canvas }) => {
    const total = staff
      .filter((row) => row.department === "Workshop")
      .reduce((sum, row) => sum + row.basic, 0);
    const heading = canvas.getByRole("button", { name: /Workshop/ });
    await expect(heading.closest("tr")).toHaveTextContent(total.toLocaleString("en-US"));
    await userEvent.click(heading);
    await expect(heading).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText("Nathan Lancaster")).toBeNull();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select All in People" }));
    await expect(canvas.getByRole("checkbox", { name: "Select Alice Whitman" })).toBeChecked();
    await waitFor(() => Promise.all(document.getAnimations().map((each) => each.finished)));
  },
});

/** People choose how to group from the toolbar, or from a column's own menu. */
export const ChooseTheGroup = meta.story({
  render: () => <Payroll initialView={{}} selectable={false} />,
  play: async ({ canvas }) => {
    const page = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "Group" }));
    await userEvent.click(await page.findByRole("menuitemradio", { name: "Department" }));
    await expect(await canvas.findByRole("button", { name: /Finance/ })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull());
    await expect(canvas.getByRole("button", { name: "By Department" })).toBeVisible();
    await expect(canvas.getByText("14 people in 4 groups")).toBeVisible();
  },
});

function TwoLevels() {
  const table = useDataTable({
    rows: invoices,
    columns: invoiceColumns,
    noun: ["invoice", "invoices"],
    pageSizes: [15, 25, 50],
    initialView: { groupBy: ["status", "owner"], pageSize: 15 },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar searchPlaceholder="Search Invoices" filters={<FilterBar />}>
          <GroupBy />
        </TableToolbar>
      }
      footer={<TableFooter />}
    />
  );
}
/** A group inside a group. When a page starts in the middle of one, its heading says Continued. */
export const TwoGroups = meta.story({
  render: () => <TwoLevels />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Next Page" }));
    await expect((await canvas.findAllByText("Continued"))[0]).toBeVisible();
  },
});

const many = makeInvoices(3_000);
function Stacked() {
  const table = useDataTable({
    rows: many,
    columns: invoiceColumns,
    noun: ["invoice", "invoices"],
    paging: "scroll",
    initialView: { groupBy: ["status", "owner"] },
  });
  return <DataTable table={table} label="Invoices" maxHeight="30rem" footer={<TableFooter />} />;
}
/**
 * While people scroll, the heading of each group stacks under the one around it, even with
 * thousands of rows. Nobody has to scroll back up to see whose invoices these are.
 */
export const StackedHeadings = meta.story({
  render: () => <Stacked />,
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector("[role=region]") as HTMLElement;
    box.scrollTo({ top: 9_000, behavior: "instant" });
    await waitFor(() => {
      const top = box.getBoundingClientRect().top;
      const held = [...canvasElement.querySelectorAll("tr[data-group] th")].map(
        (cell) => cell.getBoundingClientRect().top - top,
      );
      expect(held.some((at) => Math.abs(at - 40) < 2)).toBe(true);
      expect(held.some((at) => Math.abs(at - 76) < 2)).toBe(true);
    });
  },
});

/** Only the headings at first, for a quick look at the totals. */
export const ClosedAtFirst = meta.story({
  render: () => <Payroll groupsOpen={false} selectable={false} />,
  play: async ({ canvas }) => {
    await expect(canvas.queryByText("Nicole Parker")).toBeNull();
    await expect(canvas.getByRole("button", { name: /Finance/ })).toBeVisible();
  },
});

/* A server that sorts, pages and adds up by itself. */
function FromServer() {
  const [page, setPage] = useState<{ rows: Invoice[]; total: number }>({ rows: [], total: 0 });
  const groups = useMemo(() => {
    const all: Record<string, { count: number; summaries: { amount: number } }> = {};
    for (const row of invoices) {
      const group = all[row.status] ?? { count: 0, summaries: { amount: 0 } };
      group.count += 1;
      group.summaries.amount += row.amount;
      all[row.status] = group;
    }
    return all;
  }, []);
  const server: DataTableServer = {
    total: page.total,
    groups,
    onQuery: ({ page: number, pageSize }) => {
      const order = ["draft", "sent", "overdue", "paid"];
      const sorted = [...invoices].sort(
        (a, b) => order.indexOf(a.status) - order.indexOf(b.status),
      );
      setPage({
        rows: sorted.slice((number - 1) * pageSize, number * pageSize),
        total: sorted.length,
      });
    },
  };
  const table = useDataTable({
    rows: page.rows,
    columns: invoiceColumns,
    noun: ["invoice", "invoices"],
    pageSizes: [15, 25],
    initialView: { groupBy: ["status"], pageSize: 15 },
    server,
  });
  return <DataTable table={table} label="Invoices" footer={<TableFooter />} />;
}
/** With paging on the server, give it the count and totals of each group, and headings stay true. */
export const TotalsFromTheServer = meta.story({
  render: () => <FromServer />,
  play: async ({ canvas }) => {
    const drafts = invoices.filter((row) => row.status === "draft").length;
    await expect(
      await canvas.findByRole("button", { name: new RegExp(`Draft.*${drafts} invoices`) }),
    ).toBeVisible();
  },
});
