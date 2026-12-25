import { DataTable, ExportMenu, MenuItem, TableToolbar, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

const some = invoices.slice(0, 4);
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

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
      toolbar={
        <TableToolbar search={false}>
          <ExportMenu onExport={() => wait(1500)}>
            <MenuItem>PDF for the Accountant</MenuItem>
          </ExportMenu>
        </TableToolbar>
      }
    />
  );
}
