import { Archive, PaperPlaneTilt, Trash, UserSwitch } from "@phosphor-icons/react";
import { BulkActionBar, DataTable, useDataTable } from "@vera-ui/react";
import { columns, type Invoice, invoices } from "../invoices";

const some = invoices.slice(0, 6);

export default function Example() {
  const table = useDataTable({
    rows: some,
    columns,
    noun: ["invoice", "invoices"],
    paging: "none",
    selectable: true,
    initialSelection: ["INV-2042", "INV-2043"],
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      bulkActions={
        <BulkActionBar<Invoice>
          actions={[
            { label: "Send Reminder", icon: PaperPlaneTilt, primary: true },
            { label: "Change Owner", icon: UserSwitch },
            { label: "Archive", icon: Archive },
            { label: "Delete", icon: Trash, tone: "danger" },
          ]}
        />
      }
    />
  );
}
