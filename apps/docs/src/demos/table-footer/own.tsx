import { DataTable, Freshness, TableFooter, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

const some = invoices.slice(0, 4);
const updated = Date.now() - 4 * 60_000;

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
      footer={
        <TableFooter>
          <Freshness updatedAt={updated} />
        </TableFooter>
      }
    />
  );
}
