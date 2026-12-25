import {
  type DraftChange,
  DraftPlanBar,
  ResourceSchedule,
  type ScheduleItem,
  useDraftPlan,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { bays, jobs, shopHours, wait, ZONE } from "./data";

const meta = preview.meta({
  title: "Boards and Schedules/Draft Plan",
  component: DraftPlanBar,
  parameters: { layout: "padded" },
});

const time = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: ZONE,
});
const spot = (job: ScheduleItem) =>
  `${bays.find((bay) => bay.id === job.resource)?.name}, ${time.format(new Date(job.start))} to ${time.format(new Date(job.end))}`;
const mechanics: Record<string, string> = {
  "bay-1": "Roger Bennett",
  "bay-2": "Kevin Mason",
  "bay-3": "Isabel Shaw",
  "bay-4": "Roger Bennett",
  "bay-5": "Kevin Mason",
};

function Plan({ fails }: { fails?: boolean }): ReactElement {
  const [live, setLive] = useState<readonly ScheduleItem[]>(jobs);
  const plan = useDraftPlan({
    items: live,
    onPublish: async (changes) => {
      await wait(500);
      if (fails) throw new Error("Bay 3 was closed a minute ago. Move its jobs first.");
      setLive((all) => all.map((job) => changes.find((each) => each.id === job.id)?.after ?? job));
    },
  });
  const changes: DraftChange[] = plan.changes.map(({ id, before, after }) => ({
    id,
    title: `${after.title}, ${after.note}`,
    from: before && spot(before),
    to: spot(after),
    people: [
      ...new Set(
        [before?.resource, after.resource].flatMap((bay) =>
          bay && mechanics[bay] ? [mechanics[bay]] : [],
        ),
      ),
    ],
  }));
  return (
    <div className="flex flex-col gap-4">
      <ResourceSchedule
        label="Workshop Draft"
        resourceLabel="Bay"
        resources={bays}
        // The outline is the live plan, so people see at a glance what they moved.
        items={plan.items.map((job) => {
          const was = plan.changes.find((each) => each.id === job.id)?.before;
          return {
            ...job,
            planned: was && { start: was.start, end: was.end, resource: was.resource },
          };
        })}
        timeZone={ZONE}
        hours={[7, 18]}
        workingHours={shopHours}
        whenBusy="push"
        onChange={(moves) =>
          plan.change(
            moves.map(({ item, start, end, resource }) => ({
              id: item.id,
              to: { start, end, resource },
            })),
          )
        }
      />
      <DraftPlanBar plan={plan} changes={changes} />
    </div>
  );
}

const moveTwo = async (canvas: { findByRole: typeof screen.findByRole }) => {
  (await canvas.findByRole("button", { name: /^Oil Change, RKE-6421/ })).focus();
  await userEvent.keyboard(" {ArrowRight}{ArrowRight}{Enter}");
  (await canvas.findByRole("button", { name: /^Air Brake Service/ })).focus();
  await userEvent.keyboard(" {ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{Enter}");
};

/** Move things to try them. Nobody sees it before Publish, and Review lists every change. */
export const Default = meta.story({
  name: "Try Changes, Then Publish",
  render: () => <Plan />,
  play: async ({ canvas }) => {
    await moveTwo(canvas);
    await waitFor(() => expect(canvas.getByText("2 changes")).toBeVisible(), { timeout: 4000 });
    await userEvent.click(canvas.getByRole("button", { name: "Review" }));
    await waitFor(() => expect(screen.getByText("What Changes")).toBeVisible(), { timeout: 4000 });
    await settled();
  },
});

export const UndoAndRedo = meta.story({
  name: "Undo and Redo",
  render: () => <Plan />,
  play: async ({ canvas }) => {
    await moveTwo(canvas);
    await userEvent.click(await canvas.findByRole("button", { name: "Undo" }));
    await waitFor(() => expect(canvas.getByText("1 change")).toBeVisible());
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await expect(canvas.getByRole("button", { name: "Publish" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Redo" }));
    await userEvent.click(canvas.getByRole("button", { name: "Publish" }));
    await waitFor(
      () => expect(canvas.queryByRole("button", { name: "Publish" })).not.toBeInTheDocument(),
      { timeout: 4000 },
    );
    await settled();
  },
});

/** When publishing fails, the draft stays as it was and says why. */
export const PublishFails = meta.story({
  name: "When Publishing Fails",
  render: () => <Plan fails />,
  play: async ({ canvas }) => {
    await moveTwo(canvas);
    await userEvent.click(await canvas.findByRole("button", { name: "Publish" }));
    await waitFor(() => expect(canvas.getByText(/Bay 3 was closed a minute ago/)).toBeVisible(), {
      timeout: 4000,
    });
    await settled();
  },
});
