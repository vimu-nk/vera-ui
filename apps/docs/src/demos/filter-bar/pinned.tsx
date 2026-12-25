import { DataTable, FilterBar, TableToolbar, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

const some = invoices.slice(0, 5);

export default function Example() {
  const table = useDataTable({ rows: some, columns, paging: "none" });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={<TableToolbar search={false} filters={<FilterBar pinned={["status", "due"]} />} />}
    />
  );
}
