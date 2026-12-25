import {
  DataTable,
  type DataTableColumn,
  EditHistory,
  TableToolbar,
  useCellEditing,
  useDataTable,
} from "@vera-ui/react";
import { useState } from "react";
import { columns, type Invoice, invoices } from "../invoices";

const editable: DataTableColumn<Invoice>[] = columns.map((column) =>
  column.id === "due" || column.id === "status" ? { ...column, edit: true } : column,
);

export default function Example() {
  const [rows, setRows] = useState(() => invoices.slice(0, 5));
  const editing = useCellEditing<Invoice>({
    saving: "together",
    onSave: (changes) =>
      setRows((now) =>
        now.map((row) => {
          const mine = changes.filter((change) => change.id === row.id);
          return { ...row, ...Object.fromEntries(mine.map((each) => [each.column, each.value])) };
        }),
      ),
  });
  const table = useDataTable({ rows, columns: editable, editing, paging: "none" });
  return (
    <DataTable
      table={table}
      label="Invoices"
      toolbar={
        <TableToolbar search={false}>
          <EditHistory />
        </TableToolbar>
      }
    />
  );
}
