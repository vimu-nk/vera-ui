import {
  DataTable,
  type DataTableColumn,
  TableSettings,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { columns, type Invoice, invoices } from "../invoices";

const some = invoices.slice(0, 6);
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
    noun: ["invoice", "invoices"],
    paging: "none",
    initialView: { hidden: ["city", "owner", "note"] },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar searchPlaceholder="Search Invoices">
          <TableSettings />
        </TableToolbar>
      }
    />
  );
}
