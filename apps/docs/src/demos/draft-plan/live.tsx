import { DraftPlanBar, ResourceSchedule, type ScheduleItem, useDraftPlan } from "@vera-ui/react";
import { useState } from "react";
import { bays, jobs, ZONE } from "../planning";

const place = (job: ScheduleItem) =>
  `Bay ${job.resource}, ${new Date(job.start).toLocaleTimeString("en-US", {
    timeZone: ZONE,
    hour: "2-digit",
    minute: "2-digit",
  })}`;

export default function Example() {
  const [live, setLive] = useState(jobs);
  const plan = useDraftPlan({
    items: live,
    onPublish: (changes) =>
      setLive(live.map((job) => changes.find((each) => each.id === job.id)?.after ?? job)),
  });
  return (
    <div className="grid gap-4">
      <ResourceSchedule
        label="Workshop Draft"
        resourceLabel="Bay"
        resources={bays}
        items={plan.items}
        timeZone={ZONE}
        hours={[7, 18]}
        onChange={(moves) =>
          plan.change(
            moves.map(({ item, start, end, resource }) => ({
              id: item.id,
              to: { start, end, resource },
            })),
          )
        }
      />
      <DraftPlanBar
        plan={plan}
        changes={plan.changes.map(({ id, before, after }) => ({
          id,
          title: `${after.title}, ${after.note}`,
          from: before && place(before),
          to: place(after),
          people: ["Kevin Mason"],
        }))}
      />
    </div>
  );
}
