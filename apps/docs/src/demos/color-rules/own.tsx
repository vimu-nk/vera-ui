import { ColorRules, DataTable, TableToolbar, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

const some = invoices.slice(0, 6);

export default function Example() {
  const table = useDataTable({
    rows: some,
    columns,
    noun: ["invoice", "invoices"],
    paging: "none",
    initialView: {
      rules: [
        {
          id: "top",
          tone: "green",
          column: "amount",
          when: { column: "amount", stands: "above-average" },
        },
      ],
    },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar search={false}>
          <ColorRules />
        </TableToolbar>
      }
    />
  );
}
