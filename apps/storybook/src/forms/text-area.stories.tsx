import { Field, TextArea } from "@vera-ui/react";
import { expect, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Forms/Text Area",
  component: TextArea,
  render: (args) => (
    <div className="w-96">
      <Field label="Reason for Leave" description="Your manager sees this with the request.">
        <TextArea {...args} />
      </Field>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const area = canvas.getByRole("textbox", { name: "Reason for Leave" });
    const before = area.getBoundingClientRect().height;
    await userEvent.type(
      area,
      "Family event.{enter}Back on Monday.{enter}Handover to Nathan.{enter}Reachable by phone.",
    );
    await waitFor(() => expect(area.getBoundingClientRect().height).toBeGreaterThan(before));
  },
});

export const WithCount = meta.story({
  name: "With character count",
  args: { maxCount: 40 },
  play: async ({ canvas, userEvent }) => {
    const area = canvas.getByRole("textbox", { name: "Reason for Leave" });
    await expect(canvas.getByText("40 characters left")).toBeVisible();
    await userEvent.type(area, "Annual family trip to Burlington with my parents.");
    await expect(canvas.getByText("9 characters too many")).toBeVisible();
  },
});

export const FixedSize = meta.story({
  name: "Fixed size",
  args: { autoGrow: false, rows: 5 },
});
