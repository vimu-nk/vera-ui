import { ChangeList, FormattedValue, Lozenge } from "@vera-ui/react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Data Display/Change List",
  component: ChangeList,
  parameters: { layout: "padded" },
  args: {
    changes: [
      { label: "Job Title", before: "Payroll Assistant", after: "Payroll Manager" },
      {
        label: "Status",
        before: <Lozenge>On Trial</Lozenge>,
        after: <Lozenge tone="success">Permanent</Lozenge>,
      },
      {
        label: "Base Pay",
        before: <FormattedValue value={1450} type="currency" />,
        after: <FormattedValue value={1850} type="currency" />,
      },
      { label: "Work Phone", before: null, after: "+1 212 555 0123" },
      { label: "Room", before: "3-12", after: null },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Not Set")).toBeVisible();
    await expect(canvas.getByText("Cleared")).toBeVisible();
    // The names take only the room of the longest one. Old values, arrows and new values line up.
    const names = ["Job Title", "Work Phone", "Room"].map((name) => canvas.getByText(name));
    const column = (at: number) =>
      names.map((name) => name.nextElementSibling?.children[at]?.getBoundingClientRect().left ?? 0);
    const starts = column(0);
    for (const place of [starts, column(1), column(2)])
      await expect(new Set(place.map(Math.round)).size).toBe(1);
    // The longest old value doesn't touch the arrow.
    const old = canvas.getByText("Payroll Assistant").getBoundingClientRect();
    await expect((column(1)[0] ?? 0) - old.right).toBeGreaterThan(8);
    const range = document.createRange();
    range.selectNodeContents(canvas.getByText("Work Phone"));
    await expect((starts[0] ?? 0) - range.getBoundingClientRect().right).toBeLessThan(32);
  },
});

/** In a side panel the values go under their name, closer to it than to the next one. */
export const Narrow = meta.story({
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const box = (text: string) => canvas.getByText(text).getBoundingClientRect();
    const inside = box("Payroll Manager").top - box("Job Title").bottom;
    const between = box("Status").top - box("Payroll Manager").bottom;
    await expect(inside).toBeGreaterThanOrEqual(0);
    await expect(between).toBeGreaterThan(inside * 3);
  },
});

/** A long text shows once: what went is crossed out, and what came is marked. */
export const LongText = meta.story({
  args: {
    changes: [
      {
        label: "Delivery Note",
        before:
          "Leave the parcels at the front desk before 10:00 AM and ask the guard to sign the slip.",
        after:
          "Leave the parcels at the back gate before 12:00 PM and ask the guard to sign the slip.",
      },
      {
        label: "Reason",
        before: "The customer asked for a later day because their warehouse is closed.",
        after: "Nobody was there to sign. The driver takes everything back to Albany.",
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/ask the guard to sign the slip/)).toHaveLength(1);
    await expect(canvas.getByText(/front desk/).tagName).toBe("DEL");
    await expect(canvas.getByText(/back gate/).tagName).toBe("INS");
    // Nothing stayed the same here, so both show in full and start at the same place.
    const [old, now] = [canvas.getByText(/asked for a later day/), canvas.getByText(/Nobody was/)];
    await expect(old.getBoundingClientRect().left).toBe(now.getBoundingClientRect().left);
  },
});

export const Many = meta.story({
  args: {
    changes: Array.from({ length: 9 }, (_, i) => ({
      label: `Allowance ${i + 1}`,
      before: `${i * 500 + 1000}`,
      after: `${i * 500 + 1500}`,
    })),
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Show 4 More Changes/ }));
    await waitFor(() => expect(canvas.getByText("Allowance 9")).toBeVisible());
  },
});
