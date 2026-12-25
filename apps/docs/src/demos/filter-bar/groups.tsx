import { DataTable, FilterBar, TableToolbar, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

export default function Example() {
  const table = useDataTable({
    rows: invoices,
    columns,
    noun: ["invoice", "invoices"],
    pageSizes: [5, 25],
    initialView: {
      pageSize: 5,
      filterGroups: [
        {
          id: "urgent",
          match: "any",
          filters: [
            { column: "status", operator: "any-of", value: ["overdue"] },
            { column: "amount", operator: "more-than", value: 4000 },
          ],
        },
      ],
    },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={<TableToolbar search={false} filters={<FilterBar />} />}
    />
  );
}
