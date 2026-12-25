import { DataTable, type DataTableColumn, useCellEditing, useDataTable } from "@vera-ui/react";
import { useState } from "react";

interface Rate {
  id: string;
  job: string;
  rate: number;
  from: string;
  locked: boolean;
}

const start: Rate[] = [
  { id: "1", job: "Driver", rate: 14.5, from: "2027-01-04", locked: false },
  { id: "2", job: "Warehouse", rate: 13.2, from: "2027-01-04", locked: false },
  { id: "3", job: "Apprentice", rate: 8.4, from: "2026-10-01", locked: true },
];
const columns: DataTableColumn<Rate>[] = [
  { id: "job", header: "Job" },
  {
    id: "rate",
    header: "Hourly Rate",
    type: "money",
    edit: {
      required: true,
      can: (row) => !row.locked,
      validate: (value) =>
        Number(value) < 12.6 ? "This is under our lowest rate of $12.60." : null,
    },
  },
  {
    id: "from",
    header: "Paid From",
    type: "date",
    edit: { min: "2026-12-28", can: (row) => !row.locked },
  },
];

export default function Example() {
  const [rows, setRows] = useState(start);
  const editing = useCellEditing<Rate>({
    onSave: ([change]) =>
      setRows((now) =>
        now.map((row) => (row.id === change?.id ? { ...row, [change.column]: change.value } : row)),
      ),
  });
  const table = useDataTable({ rows, columns, editing, paging: "none" });
  return <DataTable table={table} label="Hourly Rates" />;
}
