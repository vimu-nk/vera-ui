import {
  DataGrid,
  type DataTableColumn,
  EditHistory,
  TableToolbar,
  useCellEditing,
  useDataTable,
} from "@vera-ui/react";
import { useState } from "react";
import { type PayLine, payroll } from "../payroll";

const columns: DataTableColumn<PayLine>[] = [
  { id: "name", header: "Employee" },
  { id: "basic", header: "Basic", type: "money", edit: { required: true, min: 0 } },
  { id: "overtime", header: "Overtime", type: "money", edit: { min: 0, max: 600 } },
  { id: "deductions", header: "Deductions", type: "money", edit: { min: 0 } },
  {
    id: "net",
    header: "Net Pay",
    type: "money",
    value: (row) => row.basic + row.overtime - row.deductions,
  },
];

export default function Example() {
  const [rows, setRows] = useState(payroll);
  const editing = useCellEditing<PayLine>({
    saving: "together",
    onSave: (changes) =>
      setRows((now) =>
        now.map((row) => {
          const mine = changes.filter((change) => change.id === row.id);
          return { ...row, ...Object.fromEntries(mine.map((each) => [each.column, each.value])) };
        }),
      ),
  });
  const table = useDataTable({
    rows,
    columns,
    editing,
    noun: ["person", "people"],
    paging: "none",
  });
  return (
    <DataGrid
      table={table}
      label="December Payroll"
      toolbar={
        <TableToolbar search={false}>
          <EditHistory />
        </TableToolbar>
      }
    />
  );
}
