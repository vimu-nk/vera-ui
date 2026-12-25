import { DataTable, type DataTableColumn, useDataTable } from "@vera-ui/react";
import { useState } from "react";

interface Step {
  id: string;
  who: string;
  days: number;
}

const start: Step[] = [
  { id: "1", who: "Line Manager", days: 2 },
  { id: "2", who: "Payroll", days: 1 },
  { id: "3", who: "Finance Director", days: 3 },
];
const columns: DataTableColumn<Step>[] = [
  { id: "who", header: "Who Approves" },
  { id: "days", header: "Days to Answer", type: "number" },
];

export default function Example() {
  const [steps, setSteps] = useState(start);
  const table = useDataTable({
    rows: steps,
    columns,
    noun: ["step", "steps"],
    paging: "none",
  });
  return (
    <DataTable
      table={table}
      label="Approval Steps"
      onMoveRow={(move) => setSteps([...move.rows])}
    />
  );
}
