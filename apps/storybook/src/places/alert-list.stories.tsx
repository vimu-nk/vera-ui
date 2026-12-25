import { type Alert, AlertList, type AlertListProps, Button } from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { wait, ZONE } from "../planning/data";
import { onDuty, siteAlerts } from "./data-alerts";

const meta = preview.meta({
  title: "Projects, People and Places/Alert List",
  component: AlertList,
  parameters: { layout: "padded" },
});

const extra: Omit<Alert, "id" | "at">[] = [
  {
    title: "Smoke in the Paint Shop",
    severity: "critical",
    reason: "Two detectors within 20 seconds.",
    source: "Building C",
  },
  {
    title: "Forklift Battery Low",
    severity: "medium",
    value: "14%",
    reason: "Under 15%, about 40 minutes left.",
    source: "Forklift 6",
  },
];

function Site({
  fails,
  buttons,
  ...props
}: Partial<AlertListProps> & { fails?: string; buttons?: boolean }): ReactElement {
  const [alerts, setAlerts] = useState<readonly Alert[]>(siteAlerts);
  const [count, setCount] = useState(0);
  const set = async (some: readonly Alert[], to: Partial<Alert>) => {
    await wait(fails ? 700 : 250);
    if (fails) throw new Error(fails);
    const ids = some.map((each) => each.id);
    setAlerts((all) => all.map((each) => (ids.includes(each.id) ? { ...each, ...to } : each)));
  };
  return (
    <div className="flex max-w-4xl flex-col gap-4">
      {buttons && (
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              const next = extra[count % extra.length] as Omit<Alert, "id" | "at">;
              setCount(count + 1);
              setAlerts((all) => [...all, { ...next, id: `new-${count}`, at: new Date() }]);
            }}
          >
            Something Happens
          </Button>
          <Button
            variant="secondary"
            onClick={() => setAlerts((all) => all.filter((each) => each.related !== "power-b"))}
          >
            Power Comes Back
          </Button>
        </div>
      )}
      <AlertList
        label="Site Alerts"
        alerts={alerts}
        people={onDuty}
        timeZone={ZONE}
        onTake={(some) =>
          set(some, { takenBy: { name: "You", mine: true }, snoozedUntil: undefined })
        }
        onRelease={(some) => set(some, { takenBy: undefined })}
        onSnooze={(some, until) => set(some, { snoozedUntil: until ?? undefined })}
        onPassOn={(some, person) => set(some, { takenBy: person, snoozedUntil: undefined })}
        {...props}
      />
    </div>
  );
}

/** Three alerts from one power cut are one line. Take one, snooze it, or pass it on. */
export const Overview = meta.story({
  render: () => <Site buttons />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Take Bus Off Its Route" }));
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Give Back Bus Off Its Route" })).toBeVisible(),
    );
    await userEvent.click(canvas.getByRole("button", { name: "2 Related" }));
    await waitFor(() => expect(canvas.getByText("Power Lost")).toBeVisible());
    await settled();
  },
});

/** A snoozed alert waits in its own view until its time comes. */
export const Snooze = meta.story({
  render: () => <Site />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Snooze Gate Left Open" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "1 Hour" }));
    await waitFor(() => expect(canvas.queryByText("Gate Left Open")).toBeNull());
    await userEvent.click(canvas.getByRole("radio", { name: "Snoozed 2" }));
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Wake Up Gate Left Open" })).toBeVisible(),
    );
    await settled();
  },
});

/** When someone was faster, the alert goes back to how it was and says why. */
export const TakingFails = meta.story({
  name: "Taking Fails",
  render: () => <Site fails="Nathan took it a moment ago." />,
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Take Gate Left Open" }));
    await waitFor(() => expect(canvas.getByText(/Nathan took it/)).toBeVisible(), {
      timeout: 3000,
    });
    await settled();
  },
});

/** Nothing to do. */
export const AllQuiet = meta.story({ name: "All Quiet", render: () => <Site alerts={[]} /> });

export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <Site />
    </div>
  ),
});
