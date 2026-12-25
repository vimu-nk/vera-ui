import { DataTable, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

export default function Example() {
  const table = useDataTable({
    rows: invoices,
    columns,
    noun: ["invoice", "invoices"],
    paging: "none",
    groupsOpen: false,
    initialView: { groupBy: ["status"] },
  });
  return <DataTable table={table} label="Invoices" />;
}
