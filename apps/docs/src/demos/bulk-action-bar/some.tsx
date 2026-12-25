import { PaperPlaneTilt } from "@phosphor-icons/react";
import { BulkActionBar, DataTable, useDataTable } from "@vera-ui/react";
import { columns, type Invoice, invoices } from "../invoices";

const some = invoices.slice(0, 6);

export default function Example() {
  const table = useDataTable({
    rows: some,
    columns,
    noun: ["invoice", "invoices"],
    paging: "none",
    selectable: (row) => row.status !== "draft",
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      bulkActions={
        <BulkActionBar<Invoice>
          actions={[
            {
              label: "Send Reminder",
              icon: PaperPlaneTilt,
              primary: true,
              onClick: (chosen) => chosen.clear(),
            },
          ]}
        />
      }
    />
  );
}
