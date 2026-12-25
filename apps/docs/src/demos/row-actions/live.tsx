import { Copy, PaperPlaneTilt, PencilSimple, Trash } from "@phosphor-icons/react";
import { DataTable, useDataTable } from "@vera-ui/react";
import { columns, invoices } from "../invoices";

const some = invoices.slice(0, 5);

export default function Example() {
  const table = useDataTable({ rows: some, columns, paging: "none" });
  return (
    <DataTable
      table={table}
      label="Invoices"
      rowActions={(row) => [
        { label: "Edit", icon: PencilSimple, primary: true },
        ...(row.status === "overdue"
          ? [{ label: "Send Reminder", icon: PaperPlaneTilt, primary: true }]
          : []),
        { label: "Duplicate", icon: Copy },
        { label: "Delete", icon: Trash, tone: "danger" },
      ]}
    />
  );
}
