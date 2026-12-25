import { CranePlan, type CranePlanProps } from "@vera-ui/shipping";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { wait } from "../planning/data";
import { craneJobs, craneJobsTomorrow, leaves, planBays, planCranes, ZONE } from "./data-port";

const meta = preview.meta({
  title: "Shipping/Crane Plan",
  component: CranePlan,
  parameters: { layout: "padded" },
});

const structures = [
  { after: 14, kind: "bridge" },
  { after: 42, kind: "funnel" },
] as const;

function Stay({
  jobs: start = craneJobs,
  fails,
  ...props
}: Partial<CranePlanProps> & { fails?: string }): ReactElement {
  const [jobs, setJobs] = useState(start);
  return (
    <CranePlan
      label="Vera Horizon, 612W"
      cranes={planCranes}
      bays={planBays}
      structures={structures}
      jobs={jobs}
      leaves={leaves}
      timeZone={ZONE}
      onChange={async ({ job, ...to }) => {
        await wait(400);
        if (fails) throw new Error(fails);
        setJobs((all) => all.map((each) => (each.id === job.id ? { ...each, ...to } : each)));
      }}
      {...props}
    />
  );
}
const tomorrow = { jobs: craneJobsTomorrow, leaves: new Date(Number(leaves) + 86_400_000) };

/** A line follows every crane from bay to bay. Press a crane to see its day alone. */
export const Overview = meta.story({ render: () => <Stay /> });

/** Cranes share one rail. Put QC 05 on the other side of QC 06 and the plan says so. */
export const Crossing = meta.story({
  name: "Cranes That Would Cross",
  render: () => <Stay {...tomorrow} />,
  play: async ({ canvas }) => {
    canvas.getByRole("button", { name: /^QC 05 on Bay 18.*Unload Deck/ }).focus();
    await userEvent.keyboard(" {ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}");
    await waitFor(() => expect(canvas.getByText("Would cross QC 06")).toBeVisible());
    await userEvent.keyboard(" ");
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: /^QC 05 on Bay 34.*Would cross QC 06/ }),
      ).toBeVisible(),
    );
    await settled();
  },
});

/** Another crane, another bay or another time, without dragging. */
export const MoveTo = meta.story({
  name: "Move To",
  render: () => <Stay {...tomorrow} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^QC 04 on Bay 10/ }));
    await userEvent.click(await screen.findByRole("button", { name: "Move To…" }));
    const form = within(await screen.findByRole("dialog"));
    await userEvent.click(form.getByRole("combobox", { name: "Crane" }));
    await userEvent.click(await screen.findByRole("option", { name: "QC 05" }));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    await waitFor(() => expect(form.getAllByText(/^QC 05 is on Bay/)[0]).toBeVisible());
    await settled();
  },
});

/** Only to read: no job can be moved. */
export const ReadOnly = meta.story({
  name: "Only to Read",
  render: () => <Stay onChange={undefined} />,
});

export const SavingFails = meta.story({
  name: "When Saving Fails",
  render: () => <Stay {...tomorrow} fails="Bay 02 is closed for lashing until 6:00 AM." />,
  play: async ({ canvas }) => {
    canvas.getAllByRole("button", { name: /^QC 04 on Bay 02.*Unload Deck/ })[0]?.focus();
    await userEvent.keyboard(" {ArrowRight}{ArrowRight} ");
    await waitFor(() => expect(canvas.getByText(/is back where it was/)).toBeVisible(), {
      timeout: 4000,
    });
    await settled();
  },
});

/** On a phone: what each crane does, in order. */
export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <Stay />
    </div>
  ),
});
