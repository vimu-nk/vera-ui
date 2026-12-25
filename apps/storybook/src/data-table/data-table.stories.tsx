import { FileText, Plus } from "@phosphor-icons/react";
import {
  Button,
  DataTable,
  Drawer,
  DrawerContent,
  EmptyState,
  Icon,
  KeyValueList,
  TableSettings,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { type Invoice, invoiceColumns, invoices, makeInvoices, wideInvoiceColumns } from "./data";
import { staff, staffColumns } from "./data-round-two";

const meta = preview.meta({
  title: "Data Table/Data Table",
  component: DataTable,
  parameters: { layout: "padded" },
});

const noun = ["invoice", "invoices"] as const;
const small = invoices.slice(0, 12);

function Basic() {
  const table = useDataTable({ rows: invoices, columns: invoiceColumns, noun });
  return <DataTable table={table} label="Invoices" />;
}
/**
 * Give it rows and columns. Each column says what it holds, and the cells, sorting and
 * alignment follow. Press a header to sort, hold Shift for a second column.
 */
export const Default = meta.story({
  render: () => <Basic />,
  play: async ({ canvas }) => {
    const amount = canvas.getByRole("columnheader", { name: /Amount/ });
    await userEvent.click(within(amount).getByRole("button", { name: "Amount" }));
    await expect(amount).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(within(amount).getByRole("button", { name: "Amount" }));
    await expect(amount).toHaveAttribute("aria-sort", "descending");
    const cells = canvas
      .getAllByRole("row")
      .slice(1, 6)
      .map((row) =>
        Number(row.querySelector("[data-column=amount]")?.textContent?.replace(/[^\d.]/g, "")),
      );
    await expect(cells).toEqual([...cells].sort((a, b) => b - a));
    // A second page keeps the order.
    await userEvent.click(canvas.getByRole("button", { name: "Next Page" }));
    await expect(canvas.getByText("26–50")).toBeVisible();
  },
});

/** Three presses: up, down, and back to how it was. Shift adds a second column. */
export const SortByTwo = meta.story({
  render: () => <Basic />,
  play: async ({ canvas }) => {
    const user = userEvent.setup();
    await user.click(canvas.getByRole("button", { name: "Status" }));
    await user.keyboard("{Shift>}");
    await user.click(canvas.getByRole("button", { name: "Due Date" }));
    await user.keyboard("{/Shift}");
    await expect(canvas.getByRole("columnheader", { name: /Status/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    await expect(canvas.getByRole("columnheader", { name: /Due Date/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    // Statuses sort in the order the work happens, not by the alphabet.
    await expect(canvas.getAllByRole("row")[1]).toHaveTextContent("Draft");
  },
});

function Opening() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const table = useDataTable({ rows: small, columns: invoiceColumns, noun, paging: "none" });
  const order = table.matchedRows;
  const at = order.findIndex((row) => row.id === current);
  const invoice = order[at];
  const step = (by: number) => {
    const next = order[at + by];
    return next && (() => setCurrent(next.id));
  };
  return (
    <>
      <DataTable
        table={table}
        label="Invoices"
        currentRow={current}
        onOpenRow={(row) => {
          setCurrent(row.id);
          setOpen(true);
        }}
      />
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent
          title={invoice?.id ?? "Invoice"}
          description={invoice?.customer}
          onPrevious={step(-1)}
          onNext={step(1)}
          position={`${at + 1} of ${order.length}`}
        >
          {invoice && (
            <KeyValueList
              items={[
                { label: "City", value: invoice.city },
                { label: "Note", value: invoice.note || null },
              ]}
            />
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
/**
 * Press a row to open its record. Previous and Next follow the order on screen, and after
 * closing, the needle still marks the row people were on.
 */
export const OpenARecord = meta.story({
  render: () => <Opening />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "INV-2043" }));
    const page = within(document.body);
    const drawer = await page.findByRole("dialog", { name: /INV-2043/ });
    await waitFor(() => expect(drawer).toBeVisible());
    await userEvent.click(within(drawer).getByRole("button", { name: /Next/ }));
    await page.findByRole("dialog", { name: /INV-2044/ });
    await userEvent.keyboard("{Escape}");
    // WebKit on GitHub was still closing it after a second. Long, to tell slow from stuck.
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull(), { timeout: 10_000 });
    await expect(document.querySelector("[data-row='INV-2044']")).toHaveAttribute(
      "aria-current",
      "true",
    );
  },
});

function Wide() {
  const table = useDataTable({
    rows: invoices,
    columns: wideInvoiceColumns,
    noun,
    selectable: true,
    initialView: { pinned: { start: ["id"], end: ["amount"] } },
  });
  return (
    <div className="max-w-4xl">
      <DataTable
        table={table}
        label="Invoices"
        maxHeight={420}
        rowActions={() => [{ label: "Send Again" }, { label: "Delete", tone: "danger" }]}
      />
    </div>
  );
}
/** Many columns: pinned ones stay while the rest scrolls beneath a soft edge. */
export const PinnedColumns = meta.story({
  render: () => <Wide />,
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "Invoices, Scrollable" });
    region.scrollLeft = 300;
    await waitFor(() => expect(region).toHaveAttribute("data-start"));
    const first = canvas.getByRole("rowheader", { name: "INV-2041" });
    await expect(first.getBoundingClientRect().left).toBeLessThan(
      region.getBoundingClientRect().left + 60,
    );
  },
});

const many = makeInvoices(10_000);
function Long() {
  const table = useDataTable({ rows: many, columns: invoiceColumns, noun, paging: "scroll" });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={<TableToolbar searchPlaceholder="Search Invoices" />}
    />
  );
}
/** Ten thousand rows in one smooth scroll. Only the ones in view are drawn. */
export const TenThousandRows = meta.story({
  render: () => <Long />,
  play: async ({ canvas }) => {
    const table = canvas.getByRole("table");
    await expect(table).toHaveAttribute("aria-rowcount", "10001");
    await expect(canvas.getAllByRole("row").length).toBeLessThan(80);
    const region = canvas.getByRole("region", { name: /Scrollable/ });
    region.scrollTop = region.scrollHeight;
    await waitFor(() => expect(canvas.getByRole("rowheader", { name: "INV-12040" })).toBeVisible());
    region.scrollTop = 0;
    await userEvent.type(canvas.getByRole("searchbox"), "cafe senora");
    // Accents and capitals do not matter, and every word has to be there.
    await waitFor(() => expect(canvas.getByText("824 of 10,000 invoices")).toBeVisible());
  },
});

/** Loads more under what is already there, for browsing rather than looking up. */
function More() {
  const table = useDataTable({
    rows: invoices,
    columns: invoiceColumns,
    noun,
    paging: "more",
    initialView: { pageSize: 10 },
  });
  return <DataTable table={table} label="Invoices" />;
}
export const LoadMore = meta.story({
  render: () => <More />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("10 of 86 invoices")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Load More" }));
    await expect(canvas.getByText("20 of 86 invoices")).toBeVisible();
  },
});

const server = makeInvoices(1_240);
function FromServer() {
  const [rows, setRows] = useState<Invoice[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const request = useRef(0);
  const table = useDataTable({
    rows,
    columns: invoiceColumns,
    noun,
    loading,
    selectable: true,
    server: {
      total,
      onQuery: ({ page, pageSize, search, sort }) => {
        // Your own request goes here. Only the last answer counts.
        request.current += 1;
        const mine = request.current;
        setLoading(true);
        setTimeout(() => {
          if (mine !== request.current) return;
          const found = server.filter((row) =>
            `${row.id} ${row.customer}`.toLowerCase().includes(search.toLowerCase()),
          );
          const [first] = sort;
          if (first) {
            const key = first.id as keyof Invoice;
            found.sort(
              (a, b) => ((a[key] ?? "") < (b[key] ?? "") ? -1 : 1) * (first.desc ? -1 : 1),
            );
          }
          setRows(found.slice((page - 1) * pageSize, page * pageSize));
          setTotal(found.length);
          setLoading(false);
        }, 500);
      },
    },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={<TableToolbar searchPlaceholder="Search Invoices" />}
    />
  );
}
/**
 * The server searches, sorts and pages. Old rows stay readable while new ones load, and typing
 * waits a moment so each letter is not a request.
 */
export const ServerData = meta.story({
  render: () => <FromServer />,
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByText(/of 1,240/)).toBeVisible(), { timeout: 3000 });
    await userEvent.type(canvas.getByRole("searchbox"), "tea");
    await waitFor(() => expect(canvas.queryByText(/of 1,240/)).toBeNull(), { timeout: 3000 });
    await expect(canvas.getAllByText("Lansdowne Tea Traders").length).toBeGreaterThan(5);
  },
});

function Live() {
  const [rows, setRows] = useState<Invoice[]>(small.slice(0, 6));
  const table = useDataTable({
    rows,
    columns: invoiceColumns,
    noun,
    paging: "none",
    holdNewRows: true,
  });
  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          setRows((now) => [...small.slice(now.length, now.length + 3).reverse(), ...now])
        }
      >
        Pretend 3 Invoices Arrive
      </Button>
      <DataTable table={table} label="Invoices" className="w-full" />
    </div>
  );
}
/** Live data never moves the row someone is reading. New rows wait until people ask for them. */
export const NewRowsWait = meta.story({
  render: () => <Live />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Pretend/ }));
    await expect(canvas.queryByText("INV-2049")).toBeNull();
    await userEvent.click(await canvas.findByRole("button", { name: "3 New Invoices" }));
    await expect(canvas.getByText("INV-2049")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "3 New Invoices" })).toBeNull();
    // Lets the flash finish before the contrast check.
    await waitFor(() => expect(document.querySelector(".animate-flash")).toBeNull(), {
      timeout: 4000,
    });
  },
});

function State(props: { loading?: boolean; error?: string }) {
  const table = useDataTable<Invoice>({
    rows: [],
    columns: invoiceColumns,
    noun,
    selectable: true,
    onRetry: () => undefined,
    ...props,
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      footer={false}
      empty={
        <EmptyState
          size="sm"
          icon={FileText}
          title="No Invoices Yet"
          headingLevel={3}
          actions={
            <Button size="sm" startIcon={<Icon icon={Plus} />}>
              New Invoice
            </Button>
          }
        >
          Invoices you send to customers will show here.
        </EmptyState>
      }
    />
  );
}
/** Gray lines in the shape of what is coming. */
export const Loading = meta.story({ render: () => <State loading /> });
export const Empty = meta.story({ render: () => <State /> });
/** Says what went wrong and offers another try. */
export const LoadError = meta.story({
  render: () => <State error="The server didn't answer. Check your connection." />,
});

function Settings() {
  const table = useDataTable({
    rows: small,
    columns: invoiceColumns,
    noun,
    paging: "none",
    initialView: { density: "compact" },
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
/** 32px rows for people who live in the table all day. */
export const Compact = meta.story({ render: () => <Settings /> });

function PayHeaders() {
  const table = useDataTable({
    rows: staff.slice(0, 8),
    columns: staffColumns,
    noun: ["person", "people"],
    paging: "none",
  });
  return (
    <DataTable
      table={table}
      label="December Payroll"
      toolbar={
        <TableToolbar search={false}>
          <TableSettings />
        </TableToolbar>
      }
    />
  );
}
/** Columns with the same `headerGroup` share a heading, as long as they stay side by side. */
export const GroupedHeaders = meta.story({
  render: () => <PayHeaders />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("columnheader", { name: "Earnings" })).toHaveAttribute(
      "colspan",
      "3",
    );
  },
});

const notes = [
  "Paid",
  "Customer asked to move the delivery to the second week of January because the new store opens late",
  "Call before sending",
  "Send a copy to the accounts team in Albany, and one to the regional office",
];
const withNotes = small.map((row, i) => ({ ...row, note: notes[i % notes.length] as string }));
const noteColumns = [
  ...invoiceColumns.slice(0, 4),
  { id: "note", header: "Note" },
  ...invoiceColumns.slice(4),
];
function Widths({ fill = false, width }: { fill?: boolean; width?: number }) {
  const table = useDataTable({ rows: withNotes, columns: noteColumns, noun, paging: "none" });
  return (
    <div style={{ width }}>
      <DataTable table={table} label="Invoices" columnWidths={fill ? "fill" : "content"} />
    </div>
  );
}
/**
 * Each column is as wide as its longest value, up to `maxWidth`. A longer value ends in "…",
 * and pointing at it, tapping it or reaching it with the keyboard shows it all.
 */
export const ColumnWidths = meta.story({
  render: () => <Widths width={940} />,
  play: async ({ canvas }) => {
    const long = canvas
      .getAllByText(/^Customer asked to move/)[0]
      ?.closest(".truncate") as HTMLElement;
    const status = canvas.getByRole("columnheader", { name: /Status/ });
    await waitFor(() => expect(status.offsetWidth).toBeLessThan(130));
    await expect(long.scrollWidth).toBeGreaterThan(long.clientWidth);
    await userEvent.hover(long);
    const full = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-full-value]");
      expect(el).toHaveTextContent(notes[1] as string);
      return el as HTMLElement;
    });
    await waitFor(() =>
      Promise.all(full.getAnimations({ subtree: true }).map((each) => each.finished)),
    );
  },
});

/** `columnWidths="fill"` shares the spare room among the columns, for a table with only a few. */
export const FillTheWidth = meta.story({ render: () => <Widths fill /> });
