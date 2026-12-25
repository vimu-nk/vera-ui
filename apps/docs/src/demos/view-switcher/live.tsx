import { Kanban, Rows, Table } from "@phosphor-icons/react";
import {
  DataTable,
  type DataTableColumn,
  DataViews,
  KanbanBoard,
  ResourceSchedule,
  type ScheduleItem,
  TableToolbar,
  useDataTable,
} from "@vera-ui/react";
import { useState } from "react";
import { applyMoves, bays, jobs as start, ZONE } from "../planning";

const columns: DataTableColumn<ScheduleItem>[] = [
  { id: "title", header: "Job" },
  { id: "note", header: "Van" },
  { id: "resource", header: "Bay", value: (job) => `Bay ${job.resource}` },
  { id: "start", header: "Starts", type: "date" },
];

export default function Example() {
  const [jobs, setJobs] = useState(start);
  const table = useDataTable({ rows: jobs, columns, noun: ["job", "jobs"] });
  return (
    <DataViews
      table={table}
      noun={["job", "jobs"]}
      toolbar={<TableToolbar table={table} searchPlaceholder="Search Jobs" />}
      views={[
        {
          id: "table",
          label: "Table",
          icon: Table,
          ownEmpty: true,
          render: () => <DataTable table={table} label="Jobs" />,
        },
        {
          id: "board",
          label: "Board",
          icon: Kanban,
          render: ({ rows }) => (
            <KanbanBoard
              label="Jobs by Bay"
              columns={bays.map((bay) => ({ id: bay.id, title: bay.name }))}
              cards={rows.map((job) => ({
                id: job.id,
                column: job.resource ?? "",
                title: job.title,
                note: job.note,
              }))}
            />
          ),
        },
        {
          id: "schedule",
          label: "Schedule",
          icon: Rows,
          render: ({ rows }) => (
            <ResourceSchedule
              label="Jobs in the Bays"
              resourceLabel="Bay"
              resources={bays}
              items={rows}
              timeZone={ZONE}
              hours={[7, 18]}
              onChange={(changes) => setJobs(applyMoves(jobs, changes))}
            />
          ),
        },
      ]}
    />
  );
}
