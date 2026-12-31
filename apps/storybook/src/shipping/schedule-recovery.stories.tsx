import { ScheduleRecovery, type ScheduleRecoveryProps } from "@vera-ui/shipping";
import { type ReactElement, useState } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { expectInLine } from "../forms/in-line";
import { settled } from "../layout/settled";
import { wait } from "../planning/data";
import { recoveryOptions, recoveryPorts } from "./data-recovery";

const meta = preview.meta({
  title: "Shipping/Schedule Recovery",
  component: ScheduleRecovery,
  parameters: { layout: "padded" },
  args: { label: "Vera Horizon, 612W", ports: recoveryPorts, options: recoveryOptions },
});

function Recovery({
  fails,
  ...props
}: Partial<ScheduleRecoveryProps> & { fails?: string }): ReactElement {
  const [used, setUsed] = useState<string>();
  return (
    <ScheduleRecovery
      label="Vera Horizon, 612W"
      description={used ? `${used} is used now` : "1 d 8 h late since Los Angeles"}
      ports={recoveryPorts}
      options={recoveryOptions}
      onChoose={async (option) => {
        await wait(500);
        if (fails) throw new Error(fails);
        setUsed(option.title);
      }}
      {...props}
    />
  );
}

/** Choose a way to see its line. Nothing changes until the button is pressed. */
export const Overview = meta.story({
  render: () => <Recovery />,
  play: async ({ canvas }) => {
    const faster = canvas.getByRole("radio", { name: "Sail Faster" });
    await expectInLine(faster, canvas.getByText("Sail Faster"));
    await userEvent.click(faster);
    await waitFor(() => expect(canvas.getByText("She is back on time from Norfolk")).toBeVisible());
    // All dates open on demand.
    await userEvent.click(canvas.getByRole("button", { name: "Show All Dates" }));
    await expect(canvas.getByRole("table", { name: "Vera Horizon, 612W, Dates" })).toBeVisible();
    await expect(canvas.getByText("Skipped")).toBeVisible();
    await settled();
  },
});

export const NotPossible = meta.story({
  name: "One That Can't Be Done",
  render: () => (
    <Recovery
      options={recoveryOptions.map((option) =>
        option.id === "short"
          ? {
              ...option,
              recommended: undefined,
              unavailable: "No more cranes free in Savannah on January 7",
            }
          : option,
      )}
      defaultValue="skip"
      facts={[
        {
          id: "carbon",
          name: "Carbon",
          value: (option) => Math.round((option.fuel ?? 0) * 3.114),
          write: (n) => (n === 0 ? "No Change" : `${n > 0 ? "+" : "−"}${Math.abs(n)} t CO₂`),
          better: "lower",
        },
      ]}
    />
  ),
});

export const SavingFails = meta.story({
  name: "Saving Fails",
  render: () => <Recovery fails="Savannah has just given the berth to another vessel" />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Use This Option" }));
    await waitFor(() => expect(canvas.getByText(/given the berth/)).toBeVisible(), {
      timeout: 4000,
    });
    await settled();
  },
});

export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <Recovery />
    </div>
  ),
});
