import { DataTable, type DataTableColumn, useDataTable } from "@vera-ui/react";
import { columns, type Invoice, invoices } from "../invoices";

const some = invoices.slice(0, 5);
const all: DataTableColumn<Invoice>[] = [
  ...columns,
  { id: "city", header: "City" },
  { id: "owner", header: "Owner", type: "person" },
  { id: "tags", header: "Tags", type: "tags" },
  { id: "note", header: "Note" },
];

export default function Example() {
  const table = useDataTable({
    rows: some,
    columns: all,
    paging: "none",
    initialView: { pinned: { start: ["id"], end: [] } },
  });
  return <DataTable table={table} label="Invoices" />;
}
