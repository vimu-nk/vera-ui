import { Button, Field, TextInput, UnsavedChangesDialog, useUnsavedChanges } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";

function Page() {
  const [value, setValue] = useState("");
  const [where, setWhere] = useState("Leave Request");
  const confirmLeave = useUnsavedChanges(value !== "");
  const go = async (to: string) => {
    if (await confirmLeave()) {
      setValue("");
      setWhere(to);
    }
  };
  return (
    <div className="flex w-96 flex-col gap-4">
      <nav className="flex gap-2">
        <Button variant="ghost" onClick={() => go("Dashboard")}>
          Dashboard
        </Button>
        <Button variant="ghost" onClick={() => go("Leave Request")}>
          Leave Request
        </Button>
      </nav>
      <h2 className="type-heading-03 text-text-primary">{where}</h2>
      {where === "Leave Request" && (
        <Field label="Reason">
          <TextInput value={value} onChange={(e) => setValue(e.target.value)} />
        </Field>
      )}
    </div>
  );
}

const meta = preview.meta({
  title: "Overlays/Unsaved Changes Dialog",
  component: UnsavedChangesDialog,
});

export const LeavingAPage = meta.story({
  name: "Leaving a page",
  render: () => <Page />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox", { name: "Reason" }), "Family event");
    await userEvent.click(canvas.getByRole("button", { name: "Dashboard" }));
    const ask = await screen.findByRole("alertdialog", { name: "Discard Unsaved Changes?" });
    await waitFor(() => expect(ask).toBeVisible());
    await userEvent.click(within(ask).getByRole("button", { name: "Discard Changes" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Dashboard" })).toBeVisible());
  },
});

export const Standalone = meta.story({
  args: { open: false, onKeepEditing: () => {}, onDiscard: () => {} },
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Close Editor
        </Button>
        <UnsavedChangesDialog
          open={open}
          onKeepEditing={() => setOpen(false)}
          onDiscard={() => setOpen(false)}
        />
      </>
    );
  },
});
