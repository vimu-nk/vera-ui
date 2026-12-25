import { DataTable, type DataTableColumn, useCellEditing, useDataTable } from "@vera-ui/react";
import { useState } from "react";
import { columns, type Invoice, invoices } from "../invoices";

const editable: DataTableColumn<Invoice>[] = columns.map((column) =>
  column.id === "id" ? column : { ...column, edit: { required: true } },
);

export default function Example() {
  const [rows, setRows] = useState(() => invoices.slice(0, 5));
  const editing = useCellEditing<Invoice>({
    onSave: (changes) =>
      setRows((now) =>
        now.map((row) => {
          const mine = changes.filter((change) => change.id === row.id);
          return { ...row, ...Object.fromEntries(mine.map((each) => [each.column, each.value])) };
        }),
      ),
  });
  const table = useDataTable({ rows, columns: editable, editing, paging: "none" });
  return <DataTable table={table} label="Invoices" />;
}
