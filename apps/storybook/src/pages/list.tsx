import {
  CheckCircle,
  Copy,
  DownloadSimple,
  PaperPlaneTilt,
  Plus,
  Trash,
  UploadSimple,
  UserSwitch,
} from "@phosphor-icons/react";
import {
  BulkActionBar,
  Button,
  DataTable,
  ExportMenu,
  FilterBar,
  Icon,
  InlineEdit,
  KeyValueList,
  LiveValue,
  Lozenge,
  Page,
  PageHeader,
  Person,
  RecordPager,
  RelativeTime,
  SavedViews,
  type SplitColumn,
  SplitView,
  TableFooter,
  TableSettings,
  TableToolbar,
  Tag,
  Timeline,
  useDataTable,
  useFormat,
  useSavedViews,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { type Invoice, invoiceStatus, invoices, wideInvoiceColumns } from "../data-table/data";
import type { PageArgs } from "./frame";

/** A list to work through: find, filter, save the view, and open one without losing the place. */
export function ListPage({ go, rest }: PageArgs): ReactElement {
  const [rows, setRows] = useState<readonly Invoice[]>(invoices);
  const set = (id: string, changes: Partial<Invoice>) =>
    setRows((all) => all.map((row) => (row.id === id ? { ...row, ...changes } : row)));
  const saved = useSavedViews({
    initial: [
      {
        id: "chase",
        name: "To Chase",
        view: {
          filters: [{ column: "status", operator: "any-of", value: ["overdue"] }],
          sort: [{ id: "amount", desc: true }],
        },
      },
      {
        id: "drafts",
        name: "Not Sent Yet",
        view: { filters: [{ column: "status", operator: "any-of", value: ["draft"] }] },
      },
    ],
  });
  const table = useDataTable({
    rows,
    columns: wideInvoiceColumns,
    noun: ["invoice", "invoices"],
    selectable: true,
    initialView: { hidden: ["city", "sentAt", "note", "tags"], sort: [{ id: "due", desc: false }] },
  });
  const order = table.matchedRows;
  const open = rows.find((row) => row.id === rest[0]);
  const at = order.findIndex((row) => row.id === open?.id);
  const step = (by: number) => {
    const next = order[at + by];
    return next && (() => go(`invoices/${next.id}`));
  };

  const columns: SplitColumn[] = [
    {
      id: "list",
      title: "All Invoices",
      note: rows.length,
      width: 720,
      minWidth: 440,
      content: (
        <DataTable
          // The column is the frame already.
          className="rounded-none border-0"
          table={table}
          label="Invoices"
          currentRow={open?.id}
          onOpenRow={(row) => go(`invoices/${row.id}`)}
          rowActions={(row) => [
            {
              label: "Mark as Paid",
              icon: CheckCircle,
              disabled: row.status === "paid",
              onClick: () => set(row.id, { status: "paid" }),
            },
            { label: "Duplicate", icon: Copy },
            { label: "Delete", icon: Trash, tone: "danger" },
          ]}
          toolbar={
            <TableToolbar
              start={<SavedViews saved={saved} canShare />}
              searchPlaceholder="Search Invoices"
              quickFilter="status"
              filters={<FilterBar />}
            >
              <TableSettings />
              <ExportMenu />
            </TableToolbar>
          }
          bulkActions={
            <BulkActionBar<Invoice>
              actions={[
                { label: "Send Reminder", icon: PaperPlaneTilt, primary: true },
                { label: "Change Owner", icon: UserSwitch },
                { label: "Delete", icon: Trash, tone: "danger" },
              ]}
            >
              {/* The one in the toolbar is covered now. */}
              <ExportMenu size="sm" />
            </BulkActionBar>
          }
          footer={<TableFooter />}
        />
      ),
    },
  ];
  if (open)
    columns.push({
      id: "invoice",
      title: open.id,
      padding: "md",
      actions: (
        <RecordPager
          size="sm"
          noun="Invoice"
          position={at < 0 ? undefined : at + 1}
          total={order.length}
          onPrevious={step(-1)}
          onNext={step(1)}
        />
      ),
      content: <Details invoice={open} set={(changes) => set(open.id, changes)} />,
      footer: (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" startIcon={<Icon icon={PaperPlaneTilt} />}>
            Send Reminder
          </Button>
          <Button
            disabled={open.status === "paid"}
            startIcon={<Icon icon={CheckCircle} />}
            onClick={() => set(open.id, { status: "paid" })}
          >
            Mark as Paid
          </Button>
        </div>
      ),
    });

  return (
    <Page
      fill
      header={
        <PageHeader
          title="Invoices"
          action={{ id: "new", label: "New Invoice", icon: Plus }}
          actions={[
            { id: "import", label: "Import", icon: UploadSimple },
            { id: "export", label: "Export", icon: DownloadSimple, menuOnly: true },
          ]}
        />
      }
    >
      <SplitView columns={columns} onClose={() => go("invoices")} />
    </Page>
  );
}

function Details({
  invoice,
  set,
}: {
  invoice: Invoice;
  set: (changes: Partial<Invoice>) => void;
}): ReactElement {
  const status = invoiceStatus.find((each) => each.value === invoice.status);
  const { locale } = useFormat();
  const due = new Date(`${invoice.due}T12:00`);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <LiveValue
          value={invoice.amount}
          type="currency"
          decimals={2}
          className="type-heading-04 text-text-primary"
        />
        <LiveValue value={invoice.status}>
          <Lozenge tone={status?.tone}>{status?.label}</Lozenge>
        </LiveValue>
      </div>
      <KeyValueList
        columns={2}
        items={[
          { label: "Customer", value: invoice.customer },
          { label: "City", value: invoice.city },
          {
            label: "Due Date",
            value: due.toLocaleDateString(locale, {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
          },
          {
            label: "Owner",
            value: invoice.owner ? <Person name={invoice.owner} size="sm" /> : null,
          },
          {
            label: "Tags",
            value: invoice.tags.length ? (
              <span className="flex flex-wrap gap-1">
                {invoice.tags.map((tag) => (
                  <Tag key={tag} size="sm">
                    {tag}
                  </Tag>
                ))}
              </span>
            ) : null,
          },
          {
            label: "Last Sent",
            value: invoice.sentAt ? <RelativeTime date={new Date(invoice.sentAt)} /> : null,
          },
          {
            label: "Note",
            wide: true,
            value: (
              <InlineEdit
                label="Note"
                multiline
                placeholder="Add a Note"
                value={invoice.note}
                onSave={(note) => set({ note })}
              />
            ),
          },
        ]}
      />
      <section aria-labelledby="invoice-story" className="flex flex-col gap-3">
        <h3 id="invoice-story" className="m-0 type-heading-compact-01 text-text-primary">
          What Happened
        </h3>
        <Timeline
          label="What Happened"
          precision="day"
          showNow={false}
          items={[
            {
              id: "made",
              title: "Made",
              description: invoice.owner ? `By ${invoice.owner}` : undefined,
              status: "done",
              date: new Date(due.getTime() - 30 * 86_400_000),
            },
            {
              id: "sent",
              title: "Sent to the Customer",
              status: invoice.sentAt ? "done" : "planned",
              date: invoice.sentAt ? new Date(invoice.sentAt) : undefined,
            },
            {
              id: "paid",
              title: "Paid",
              status:
                invoice.status === "paid"
                  ? "done"
                  : invoice.status === "overdue"
                    ? "late"
                    : "planned",
              due: invoice.status === "paid" ? undefined : due,
            },
          ]}
        />
      </section>
    </div>
  );
}
