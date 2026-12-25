import { DataTable, type DataTableColumn, useDataTable } from "@vera-ui/react";
import { faces } from "../pictures";

interface Employee {
  name: string;
  job: string;
  picture?: string;
  status: "active" | "leave";
  salary: number;
  started: string;
  skills: string[];
  training: number;
  account: string;
}

const employees: Employee[] = [
  {
    name: "Nicole Parker",
    job: "Payroll Officer",
    picture: faces.nicole,
    status: "active",
    salary: 41200,
    started: "2021-05-03",
    skills: ["Payroll", "First Aid"],
    training: 100,
    account: "20-11-04 1438 2210",
  },
  {
    name: "Tom Beckett",
    job: "Warehouse Lead",
    picture: faces.tom,
    status: "leave",
    salary: 33800,
    started: "2023-09-18",
    skills: ["Forklift"],
    training: 60,
    account: "20-11-04 7719 0032",
  },
];
const columns: DataTableColumn<Employee>[] = [
  {
    id: "name",
    header: "Employee",
    type: "person",
    image: (row) => row.picture,
    description: (row) => row.job,
  },
  {
    id: "status",
    header: "Status",
    type: "status",
    options: [
      { value: "active", label: "Active", tone: "success" },
      { value: "leave", label: "On Leave", tone: "info" },
    ],
  },
  { id: "salary", header: "Salary", type: "money", format: { decimals: 0 } },
  { id: "started", header: "Started", type: "date" },
  { id: "skills", header: "Skills", type: "tags" },
  { id: "training", header: "Training", type: "progress" },
  { id: "account", header: "Bank Account", type: "sensitive" },
];

export default function Example() {
  const table = useDataTable({
    rows: employees,
    columns,
    getRowId: (row) => row.name,
    paging: "none",
  });
  return <DataTable table={table} label="Employees" />;
}
