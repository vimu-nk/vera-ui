import { CalendarBlank, Kanban, Rows, Table } from "@phosphor-icons/react";
import {
  DataTable,
  type DataTableColumn,
  DataViews,
  EventCalendar,
  KanbanBoard,
  ResourceSchedule,
  TableToolbar,
  useDataTable,
  ViewSwitcher,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { at, day, TODAY, ZONE } from "./data";

const meta = preview.meta({
  title: "Boards and Schedules/View Switcher",
  component: ViewSwitcher,
  parameters: { layout: "padded" },
});

interface Job {
  id: string;
  title: string;
  van: string;
  status: string;
  start: Date;
  end: Date;
}
const statuses = [
  { id: "planned", title: "Planned" },
  { id: "road", title: "On the Road" },
  { id: "done", title: "Done", done: true },
];
const vans = ["Van 1", "Van 2", "Van 3", "Van 4"];
const names = [
  "Office Furniture",
  "School Meals",
  "Laundry Pickup",
  "Medical Supplies",
  "Staff Transport",
  "Archive Boxes",
];
const start: Job[] = Array.from({ length: 14 }, (_, i) => {
  const on = i < 9 ? TODAY : day((i % 4) + 1);
  const from = 8 + (Math.floor(i / 4) % 3) * 3 + (i % 3) * 0.5;
  return {
    id: `T-${2041 + i}`,
    title: names[i % names.length] as string,
    van: vans[i % 4] as string,
    status: (i < 3 ? "done" : i < 6 ? "road" : "planned") as string,
    start: at(on, from),
    end: at(on, from + 1.5 + (i % 2)),
  };
});

const columns: DataTableColumn<Job>[] = [
  { id: "id", header: "Trip", value: (row) => row.id },
  { id: "title", header: "What", value: (row) => row.title },
  { id: "van", header: "Vehicle", value: (row) => row.van },
  {
    id: "status",
    header: "Status",
    type: "status",
    value: (row) => row.status,
    options: [
      { value: "planned", label: "Planned", tone: "neutral" },
      { value: "road", label: "On the Road", tone: "info" },
      { value: "done", label: "Done", tone: "success" },
    ],
  },
  { id: "start", header: "Starts", type: "date", value: (row) => row.start },
];
const colors = { planned: "blue", road: "teal", done: "gray" } as const;

function Trips({ first = "table" }: { first?: string }): ReactElement {
  const [trips, setTrips] = useState(start);
  const table = useDataTable<Job>({ rows: trips, columns, noun: ["trip", "trips"] });
  const change = (id: string, to: Partial<Job>) =>
    setTrips((all) => all.map((each) => (each.id === id ? { ...each, ...to } : each)));
  const items = (rows: readonly Job[]) =>
    rows.map((row) => ({
      id: row.id,
      title: row.title,
      note: row.id,
      resource: row.van,
      start: row.start,
      end: row.end,
      color: colors[row.status as keyof typeof colors],
    }));
  return (
    <DataViews<Job>
      table={table}
      noun={["trip", "trips"]}
      defaultValue={first}
      toolbar={
        <TableToolbar
          table={table}
          searchPlaceholder="Search Trips"
          quickFilter="status"
          className="border-0 p-0"
        />
      }
      views={[
        {
          id: "table",
          label: "Table",
          icon: Table,
          ownEmpty: true,
          render: ({ chosen, onChoose }) => (
            <DataTable
              table={table}
              label="Trips"
              currentRow={chosen}
              onOpenRow={(row) => onChoose(row.id)}
            />
          ),
        },
        {
          id: "board",
          label: "Board",
          icon: Kanban,
          render: ({ rows, chosen, onChoose }) => (
            <KanbanBoard
              label="Trips by Status"
              columns={statuses}
              cards={rows.map((row) => ({
                id: row.id,
                column: row.status,
                title: row.title,
                note: `${row.id}, ${row.van}`,
              }))}
              openId={chosen}
              onOpen={(card) => onChoose(card.id)}
              onMove={({ card, column }) => change(card.id, { status: column })}
            />
          ),
        },
        {
          id: "calendar",
          label: "Calendar",
          icon: CalendarBlank,
          render: ({ rows }) => (
            <EventCalendar
              label="Trips by Day"
              defaultView="week"
              views={["week", "month"]}
              hours={[7, 19]}
              timeZone={ZONE}
              items={items(rows)}
              onChange={(moves) => {
                for (const move of moves)
                  change(move.item.id, { start: new Date(move.start), end: new Date(move.end) });
              }}
            />
          ),
        },
        {
          id: "schedule",
          label: "Schedule",
          icon: Rows,
          render: ({ rows }) => (
            <ResourceSchedule
              label="Trips by Vehicle"
              resourceLabel="Vehicle"
              resources={vans.map((van) => ({ id: van, name: van }))}
              hours={[7, 19]}
              timeZone={ZONE}
              items={items(rows)}
              onChange={(moves) => {
                for (const move of moves)
                  change(move.item.id, {
                    start: new Date(move.start),
                    end: new Date(move.end),
                    van: move.resource ?? "",
                  });
              }}
            />
          ),
        },
      ]}
    />
  );
}

/** Search once, then look at the same trips as a table, a board, a calendar or a schedule. */
export const Default = meta.story({
  name: "One Set of Rows, Four Views",
  render: () => <Trips />,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search Trips" }), "school");
    await userEvent.click(canvas.getByRole("radio", { name: "Board" }));
    await waitFor(() =>
      expect(canvas.getAllByRole("button", { name: "School Meals" }).length).toBeGreaterThan(0),
    );
    await expect(canvas.queryByRole("button", { name: "Laundry Pickup" })).not.toBeInTheDocument();
    await settled();
  },
});

export const AsSchedule = meta.story({
  name: "As a Schedule",
  render: () => <Trips first="schedule" />,
});
