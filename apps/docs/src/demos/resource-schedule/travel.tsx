import { ResourceSchedule, type ScheduleItem, type ScheduleResource } from "@vera-ui/react";
import { useState } from "react";
import { applyMoves, at, TODAY, ZONE } from "../planning";

const nurses: ScheduleResource[] = [
  { id: "megan", name: "Megan Ingram", description: "Home nurse", kind: "person" },
  { id: "craig", name: "Craig Allen", description: "Physiotherapist", kind: "person" },
];
const road = { before: 30, after: 30 };
const visits: ScheduleItem[] = [
  {
    id: "1",
    title: "Mr Webb",
    resource: "megan",
    start: at(TODAY, 9),
    end: at(TODAY, 10),
    travel: road,
  },
  {
    id: "2",
    title: "Mrs Doyle",
    resource: "megan",
    start: at(TODAY, 11.5),
    end: at(TODAY, 12.5),
    travel: road,
  },
  {
    id: "3",
    title: "Mr Selby",
    resource: "craig",
    start: at(TODAY, 10),
    end: at(TODAY, 11),
    travel: road,
  },
];

export default function Example() {
  const [items, setItems] = useState(visits);
  return (
    <ResourceSchedule
      label="Home Visits"
      resourceLabel="Person"
      resources={nurses}
      items={items}
      timeZone={ZONE}
      hours={[7, 16]}
      views={["day"]}
      onChange={(changes) => setItems(applyMoves(items, changes))}
    />
  );
}
