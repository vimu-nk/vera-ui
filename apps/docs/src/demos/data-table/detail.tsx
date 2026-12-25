import { DataTable, KeyValueList, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

const some = invoices.slice(0, 5);

export default function Example() {
  const table = useDataTable({ rows: some, columns, paging: "none" });
  return (
    <DataTable
      table={table}
      label="Invoices"
      renderDetail={(row) => (
        <KeyValueList
          columns={3}
          items={[
            { label: "City", value: row.city },
            { label: "Owner", value: row.owner },
            { label: "Note", value: row.note || null },
          ]}
        />
      )}
    />
  );
}
