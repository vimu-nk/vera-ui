import { Archive, PaperPlaneTilt } from "@phosphor-icons/react";
import { BulkActionBar, DataTable, TableToolbar, useDataTable } from "@vera-ui/react";
import { columns, type Invoice, invoices } from "../invoices";

export default function Example() {
  const table = useDataTable({
    rows: invoices,
    columns,
    noun: ["invoice", "invoices"],
    pageSizes: [8, 25],
    selectable: true,
    initialSelection: ["INV-2043"],
    initialView: { pageSize: 8, sort: [{ id: "amount", desc: true }] },
  });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={<TableToolbar searchPlaceholder="Search Invoices" />}
      bulkActions={
        <BulkActionBar<Invoice>
          actions={[
            { label: "Send Reminder", icon: PaperPlaneTilt, primary: true },
            { label: "Archive", icon: Archive },
          ]}
        />
      }
    />
  );
}
