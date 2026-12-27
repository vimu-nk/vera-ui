import { PaperPlaneTilt, PencilSimple } from "@phosphor-icons/react";
import {
  BulkActionBar,
  DataTable,
  ExportMenu,
  FilterBar,
  HighlightKey,
  type HighlightRule,
  SavedViews,
  TableFooter,
  TableSettings,
  TableToolbar,
  useDataTable,
  useSavedViews,
} from "@vera-ui/react";
import { columns, type Invoice, invoices } from "../invoices";

const rules: HighlightRule<Invoice>[] = [
  {
    label: "Large and Late",
    tone: "danger",
    column: "amount",
    when: (row) => row.status === "overdue" && row.amount > 3000,
  },
];

export default function Example() {
  const saved = useSavedViews({
    initial: [
      {
        id: "chase",
        name: "To Chase Today",
        view: { filters: [{ column: "status", operator: "any-of", value: ["overdue"] }] },
      },
    ],
  });
  const table = useDataTable({
    rows: invoices,
    columns,
    noun: ["invoice", "invoices"],
    selectable: true,
    highlights: rules,
    pageSizes: [8, 25],
    initialView: { pageSize: 8 },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar
          start={<SavedViews saved={saved} allLabel="All Invoices" />}
          searchPlaceholder="Search Invoices"
          filters={<FilterBar />}
        >
          <TableSettings />
          <ExportMenu />
        </TableToolbar>
      }
      bulkActions={
        <BulkActionBar<Invoice>
          actions={[{ label: "Send Reminder", icon: PaperPlaneTilt, primary: true }]}
        >
          <ExportMenu size="sm" />
        </BulkActionBar>
      }
      rowActions={() => [{ label: "Edit", icon: PencilSimple, primary: true }]}
      footer={
        <TableFooter>
          <HighlightKey />
        </TableFooter>
      }
    />
  );
}
