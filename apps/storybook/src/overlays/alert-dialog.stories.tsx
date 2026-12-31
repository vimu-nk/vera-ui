import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
  Button,
  confirm,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { expectBeside } from "../middle";

const meta = preview.meta({
  title: "Overlays/Alert Dialog",
  component: AlertDialogContent,
});

export const Danger = meta.story({
  name: "Destructive action",
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="danger" />}>Delete Pay Stubs</AlertDialogTrigger>
      <AlertDialogContent
        title="Delete 12 Pay Stubs?"
        description="The pay stubs for December will be removed for 12 employees. Employees who already downloaded them keep their copies. This can’t be undone."
        actionLabel="Delete Pay Stubs"
        onAction={() => new Promise((resolve) => setTimeout(resolve, 600))}
      />
    </AlertDialog>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete Pay Stubs" }));
    const ask = await screen.findByRole("alertdialog", { name: "Delete 12 Pay Stubs?" });
    await waitFor(() => expect(ask).toBeVisible());
    await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
    await expectBeside(ask.querySelector("svg") as Element, ask, "Delete 12 Pay Stubs?");
  },
});

export const TypeToConfirm = meta.story({
  name: "Type to confirm",
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="danger" />}>Delete Depot</AlertDialogTrigger>
      <AlertDialogContent
        title="Delete Albany Depot?"
        description="All 14 bays, their bookings and their history will be deleted. This can’t be undone."
        actionLabel="Delete Depot"
        confirmText="Albany Depot"
      />
    </AlertDialog>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete Depot" }));
    const input = await screen.findByRole("textbox", { name: "Type Albany Depot to confirm" });
    const action = screen.getByRole("button", { name: "Delete Depot" });
    await expect(action).toBeDisabled();
    await userEvent.type(input, "Albany Depot");
    await expect(action).toBeEnabled();
  },
});

export const Warning = meta.story({
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="secondary" />}>
        Close Payroll Period
      </AlertDialogTrigger>
      <AlertDialogContent
        tone="warning"
        title="Close the December Period?"
        description="Late timesheets will move to January. You can reopen the period until January 5."
        actionLabel="Close Period"
      />
    </AlertDialog>
  ),
});

function FromCode() {
  const [result, setResult] = useState("Nothing chosen yet.");
  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="secondary"
        onClick={async () => {
          const ok = await confirm({
            title: "Archive 3 Reports?",
            description: "Archived reports stay searchable but stop refreshing.",
            actionLabel: "Archive Reports",
            tone: "default",
          });
          setResult(ok ? "Archived." : "Kept.");
        }}
      >
        Archive Reports
      </Button>
      <output className="type-body-compact-01 text-text-secondary">{result}</output>
    </div>
  );
}

export const Confirm = meta.story({
  name: "confirm() from code",
  render: () => <FromCode />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Archive Reports" }));
    const ask = await screen.findByRole("alertdialog", { name: "Archive 3 Reports?" });
    await userEvent.click(within(ask).getByRole("button", { name: "Archive Reports" }));
    await waitFor(() => expect(canvas.getByText("Archived.")).toBeVisible());
  },
});
