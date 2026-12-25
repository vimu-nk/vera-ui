import { CheckCircle, NavigationArrow, Warehouse, Wrench } from "@phosphor-icons/react";
import { DataTable, type DataTableColumn, FormatProvider, useDataTable } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import {
  type PayLine,
  payroll,
  payrollColumns,
  type Student,
  students,
  type Vehicle,
  vehicles,
} from "./data";

const meta = preview.meta({
  title: "Data Table/Ready-Made Cells",
  parameters: { layout: "padded" },
});

const vehicleColumns: DataTableColumn<Vehicle>[] = [
  {
    id: "id",
    header: "Vehicle",
    type: "link",
    href: (row) => row.page,
    description: (row) => row.model,
  },
  {
    id: "state",
    header: "Status",
    type: "status",
    options: [
      { value: "ready", label: "Ready", tone: "success", icon: CheckCircle },
      { value: "bay", label: "In Bay", tone: "info", icon: Warehouse },
      { value: "route", label: "On Route", tone: "discovery", icon: NavigationArrow },
      { value: "repair", label: "In Repair", tone: "warning", icon: Wrench },
    ],
  },
  { id: "driver", header: "Driver", type: "person" },
  { id: "load", header: "Load", type: "unit", unit: "kilogram" },
  { id: "distance", header: "Distance", type: "unit", unit: "kilometer" },
  {
    id: "fuel",
    header: "Fuel",
    type: "progress",
    help: "Read from the vehicle every 10 minutes.",
  },
  { id: "service", header: "Next Service", type: "date" },
  { id: "seen", header: "Last Seen", type: "date", dateFormat: "relative" },
];
function Vehicles() {
  const table = useDataTable({
    rows: vehicles,
    columns: vehicleColumns,
    noun: ["vehicle", "vehicles"],
    paging: "none",
    initialView: { density: "roomy" },
  });
  return <DataTable table={table} label="Vehicles" />;
}
/** Links, statuses with icons, people, units, progress and times. */
export const Fleet = meta.story({
  render: () => <Vehicles />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("2,450")).toBeVisible();
    await expect(canvas.getAllByText("Unassigned")[0]).toBeVisible();
  },
});

/** The same loads and distances for someone who works in pounds and miles. */
export const ImperialUnits = meta.story({
  render: () => (
    <FormatProvider units="imperial" locale="en-GB">
      <Vehicles />
    </FormatProvider>
  ),
});

function Payroll() {
  const table = useDataTable<PayLine>({
    rows: payroll,
    columns: payrollColumns,
    noun: ["employee", "employees"],
    paging: "none",
  });
  return <DataTable table={table} label="December Payroll" />;
}
/** Money lines up by its digits, and account numbers stay hidden until someone asks. */
export const PayrollRun = meta.story({
  render: () => <Payroll />,
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/7710 2288/)).toBeNull();
  },
});

const studentColumns: DataTableColumn<Student>[] = [
  { id: "name", header: "Student", type: "person", description: (row) => row.id },
  { id: "grade", header: "Grade", type: "tags" },
  { id: "attendance", header: "Attendance", type: "percent" },
  { id: "average", header: "Average Score", type: "progress" },
  { id: "subjects", header: "Subjects", type: "tags" },
  { id: "guardian", header: "Guardian", searchable: false },
];
function Students() {
  const table = useDataTable({
    rows: students,
    columns: studentColumns,
    noun: ["student", "students"],
    paging: "none",
  });
  return <DataTable table={table} label="Students" />;
}
/** Tags that do not fit fold into a number that opens the rest. */
export const StudentList = meta.story({ render: () => <Students /> });
