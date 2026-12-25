import { DataTable, TableFooter, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

export default function Example() {
  const table = useDataTable({
    rows: invoices,
    columns,
    noun: ["invoice", "invoices"],
    pageSizes: [5, 10, 25],
    initialView: { pageSize: 5 },
  });
  return <DataTable table={table} label="Invoices" footer={<TableFooter />} />;
}
