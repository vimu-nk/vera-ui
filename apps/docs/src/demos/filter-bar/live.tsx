import { DataTable, FilterBar, TableToolbar, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

export default function Example() {
  const table = useDataTable({
    rows: invoices,
    columns,
    noun: ["invoice", "invoices"],
    pageSizes: [6, 25],
    initialView: {
      pageSize: 6,
      filters: [
        { column: "status", operator: "any-of", value: ["sent", "overdue"] },
        { column: "amount", operator: "at-least", value: 1500 },
      ],
    },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={<TableToolbar searchPlaceholder="Search Invoices" filters={<FilterBar />} />}
    />
  );
}
