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
    await expect(canvas.getByText("Not set")).toBeInTheDocument();
    await expect(canvas.getByText("Cleared")).toBeInTheDocument();
    // The names take only the room of the longest one, and the values line up.
    const names = ["Job Title", "Work Phone", "Room"].map((name) => canvas.getByText(name));
    const starts = names.map((name) => name.nextElementSibling?.getBoundingClientRect().left ?? 0);
    await expect(new Set(starts.map(Math.round)).size).toBe(1);
    const range = document.createRange();
    range.selectNodeContents(canvas.getByText("Work Phone"));
    await expect((starts[0] ?? 0) - range.getBoundingClientRect().right).toBeLessThan(32);
  },
});

/** In long text, only the words that differ are marked. */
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
    ],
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
