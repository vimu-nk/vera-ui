import { findTimes, ResourceSchedule, type SchedulePlace, UnplannedList } from "@vera-ui/react";
import { useState } from "react";
import { applyMoves, at, bays, day, hours, jobs, waiting, ZONE } from "../planning";

export default function Example() {
  const [items, setItems] = useState(jobs);
  const [left, setLeft] = useState(waiting);
  const plan = (id: string, place: SchedulePlace) => {
    const job = left.find((each) => each.id === id);
    if (!job) return;
    setLeft(left.filter((each) => each !== job));
    setItems([...items, { id, title: job.title, note: job.note, ...place }]);
  };
  return (
    <div className="grid gap-4">
      <UnplannedList
        items={left}
        resources={bays}
        resourceLabel="Bay"
        timeZone={ZONE}
        onPlan={(item, place) => plan(item.id, place)}
        suggest={(item) =>
          findTimes({
            minutes: item.minutes,
            items,
            resources: bays,
            from: at(day(1), 8),
            workingHours: hours,
            timeZone: ZONE,
          })
        }
      />
      <ResourceSchedule
        label="Workshop"
        resourceLabel="Bay"
        resources={bays}
        items={items}
        timeZone={ZONE}
        hours={[7, 18]}
        onPlan={plan}
        onChange={(changes) => setItems(applyMoves(items, changes))}
      />
    </div>
  );
}
