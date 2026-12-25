import { Button, InlineMessage, type InlineMessageState } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Inline Message",
  component: InlineMessage,
  args: { state: "saved" },
});

export const Default = meta.story({});

export const States = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <InlineMessage state="saving" />
      <InlineMessage state="saved" fadeAfter={0}>
        Saved 2 min ago
      </InlineMessage>
      <InlineMessage state="info">Changes apply from next month</InlineMessage>
      <InlineMessage state="warning">2 rows were skipped</InlineMessage>
      <InlineMessage state="error" onRetry={fn()} />
    </div>
  ),
});

export const NextToSave = meta.story({
  name: "Next to a Save Button",
  render: () => {
    const [state, setState] = useState<InlineMessageState | null>(null);
    const save = (fail: boolean) => {
      setState("saving");
      setTimeout(() => setState(fail ? "error" : "saved"), 400);
    };
    return (
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={() => save(false)}>
          Save
        </Button>
        <Button size="sm" variant="secondary" onClick={() => save(true)}>
          Save (Fails)
        </Button>
        {state && <InlineMessage state={state} onRetry={() => save(false)} />}
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Saving…");
    await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Saved"));
    await userEvent.click(canvas.getByRole("button", { name: "Save (Fails)" }));
    await waitFor(() => expect(canvas.getByRole("alert")).toHaveTextContent("Couldn't save"));
  },
});
