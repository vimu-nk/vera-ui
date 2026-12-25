import { ArrowRight } from "@phosphor-icons/react";
import { DataTable, type DataTableColumn, Icon, useDataTable } from "@vera-ui/react";

interface Lane {
  id: string;
  from: string;
  to: string;
  hours: number;
}

const lanes: Lane[] = [
  { id: "1", from: "Albany", to: "New York", hours: 4.5 },
  { id: "2", from: "Raleigh", to: "Providence", hours: 5.25 },
];
const columns: DataTableColumn<Lane>[] = [
  {
    id: "lane",
    header: "Route",
    value: (row) => `${row.from} to ${row.to}`,
    cell: (row) => (
      <span className="flex items-center gap-2">
        {row.from}
        <Icon icon={ArrowRight} size="sm" className="text-icon-secondary" label="to" />
        {row.to}
      </span>
    ),
  },
  { id: "hours", header: "Driving Time", type: "unit", unit: "hour" },
];

export default function Example() {
  const table = useDataTable({ rows: lanes, columns, paging: "none" });
  return <DataTable table={table} label="Routes" />;
}
