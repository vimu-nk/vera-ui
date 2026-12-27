import {
  CheckCircle,
  Copy,
  PaperPlaneTilt,
  PencilSimple,
  Plus,
  Trash,
  UserSwitch,
} from "@phosphor-icons/react";
import {
  BulkActionBar,
  Button,
  ColorRules,
  DataTable,
  Drawer,
  DrawerContent,
  ExportMenu,
  FilterBar,
  FormatProvider,
  FormattedValue,
  Freshness,
  GroupBy,
  HighlightKey,
  Icon,
  KeyValueList,
  Lozenge,
  SavedViews,
  TableFooter,
  TableSettings,
  TableToolbar,
  useDataTable,
  useSavedViews,
} from "@vera-ui/react";
import { useState } from "react";
import preview from "../../.storybook/preview";
import { ago } from "../data-display/data";
import { type Invoice, invoiceStatus, invoices, wideInvoiceColumns } from "./data";

const meta = preview.meta({
  title: "Data Table/Everything Together",
  parameters: { layout: "fullscreen" },
});

function Screen() {
  const [current, setCurrent] = useState<string | null>("INV-2045");
  const [open, setOpen] = useState(false);
  const saved = useSavedViews({
    initial: [
      {
        id: "chase",
        name: "To Chase Today",
        view: {
          filters: [{ column: "status", operator: "any-of", value: ["overdue"] }],
          sort: [{ id: "amount", desc: true }],
        },
      },
    ],
  });
  const table = useDataTable({
    rows: invoices,
    columns: wideInvoiceColumns,
    noun: ["invoice", "invoices"],
    selectable: true,
    initialView: {
      hidden: ["city", "sentAt", "note"],
      sort: [{ id: "due", desc: false }],
    },
  });
  const order = table.matchedRows;
  const at = order.findIndex((row) => row.id === current);
  const invoice = order[at];
  const step = (by: number) => {
    const next = order[at + by];
    return next && (() => setCurrent(next.id));
  };
  const status = invoiceStatus.find((each) => each.value === invoice?.status);
  return (
    <main className="min-h-dvh bg-background px-4 py-6 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="type-heading-05 text-text-primary">Invoices</h1>
          <Button startIcon={<Icon icon={Plus} />}>New Invoice</Button>
        </header>
        <DataTable
          table={table}
          label="Invoices"
          currentRow={current}
          rowMenu
          onOpenRow={(row) => {
            setCurrent(row.id);
            setOpen(true);
          }}
          rowActions={(row: Invoice) => [
            { label: "Edit", icon: PencilSimple, primary: true },
            { label: "Mark as Paid", icon: CheckCircle, disabled: row.status === "paid" },
            { label: "Duplicate", icon: Copy },
            { label: "Delete", icon: Trash, tone: "danger" },
          ]}
          toolbar={
            <TableToolbar
              start={<SavedViews saved={saved} canShare />}
              searchPlaceholder="Search Invoices"
              searchShortcut={["/"]}
              quickFilter="status"
              filters={<FilterBar />}
            >
              <GroupBy />
              <ColorRules iconOnly />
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
          footer={
            <TableFooter>
              <HighlightKey />
              <Freshness updatedAt={ago(0, 0, 2)} />
            </TableFooter>
          }
        />
      </div>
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
                { label: "Status", value: <Lozenge tone={status?.tone}>{status?.label}</Lozenge> },
                {
                  label: "Amount",
                  value: <FormattedValue type="currency" value={invoice.amount} />,
                },
                { label: "City", value: invoice.city },
                { label: "Note", value: invoice.note || null },
              ]}
            />
          )}
        </DrawerContent>
      </Drawer>
    </main>
  );
}

/** A whole working screen: views, search, filters, choosing, opening and exporting. */
export const InvoiceList = meta.story({
  render: () => (
    <FormatProvider timeZone="America/New_York">
      <Screen />
    </FormatProvider>
  ),
});
