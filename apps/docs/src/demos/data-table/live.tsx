import { DataTable, type DataTableColumn, TableToolbar, useDataTable } from "@vera-ui/react";
import { type Invoice, invoices } from "../invoices";

const columns: DataTableColumn<Invoice>[] = [
  { id: "id", header: "Invoice" },
  { id: "customer", header: "Customer" },
  {
    id: "status",
    header: "Status",
    type: "status",
    options: [
      { value: "draft", label: "Draft" },
      { value: "sent", label: "Sent", tone: "info" },
      { value: "overdue", label: "Overdue", tone: "danger" },
      { value: "paid", label: "Paid", tone: "success" },
    ],
  },
  { id: "amount", header: "Amount", type: "money", summary: "sum" },
  { id: "due", header: "Due Date", type: "date" },
];

export default function Example() {
  const table = useDataTable({
    rows: invoices,
    columns,
    noun: ["invoice", "invoices"],
    pageSizes: [8, 25],
    initialView: { pageSize: 8 },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={<TableToolbar searchPlaceholder="Search Invoices" />}
    />
  );
}
