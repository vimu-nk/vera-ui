import { DataTable, type DataTableColumn, useDataTable } from "@vera-ui/react";
import { columns, type Invoice, invoices } from "../invoices";

const some = invoices.slice(0, 9);
const all: DataTableColumn<Invoice>[] = [
  ...columns,
  { id: "owner", header: "Owner", type: "person" },
];

export default function Example() {
  const table = useDataTable({
    rows: some,
    columns: all,
    noun: ["invoice", "invoices"],
    paging: "none",
    initialView: { groupBy: ["status", "owner"] },
  });
  return <DataTable table={table} label="Invoices" />;
}
