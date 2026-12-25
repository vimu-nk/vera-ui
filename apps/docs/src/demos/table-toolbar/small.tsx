import { DataTable, TableToolbar, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

const some = invoices.slice(0, 5);

export default function Example() {
  const table = useDataTable({
    rows: some,
    columns,
    noun: ["invoice", "invoices"],
    paging: "none",
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={<TableToolbar searchPlaceholder="Customer or Number" />}
    />
  );
}
