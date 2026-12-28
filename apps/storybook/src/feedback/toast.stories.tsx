import {
  Button,
  Dialog,
  DialogContent,
  DialogTrigger,
  ToastProvider,
  useToast,
} from "@vera-ui/react";
import { expect, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";

const meta = preview.meta({
  title: "Feedback/Toast",
  component: ToastProvider,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <ToastProvider>
        <div className="flex min-h-[28rem] items-start p-6">
          <Story />
        </div>
      </ToastProvider>
    ),
  ],
});

function Tones() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="secondary"
        onClick={() =>
          toast.success("Leave Request Sent", {
            description: "Your manager will reply within 2 days.",
          })
        }
      >
        Success
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.info("Timesheet Reminder", { description: "Submit this week's hours by Friday." })
        }
      >
        Info
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.warning("Low Stock", { description: "Only 4 brake pad sets left in Bay 2." })
        }
      >
        Warning
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.error("Pay Stub Not Sent", {
            description: "The email server didn't respond. Try again in a few minutes.",
          })
        }
      >
        Error
      </Button>
    </div>
  );
}

export const Default = meta.story({
  name: "Tones",
  render: () => <Tones />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Success" }));
    const body = within(document.body);
    await waitFor(() => expect(body.getByText("Leave Request Sent")).toBeVisible());
  },
});

function UndoExample() {
  const toast = useToast();
  return (
    <Button
      variant="danger"
      onClick={() =>
        toast.show({
          title: "3 Rows Deleted",
          description: "They're in the trash for 30 days.",
          action: { label: "Undo", onClick: () => toast.success("Rows Restored") },
        })
      }
    >
      Delete 3 Rows
    </Button>
  );
}

export const Undo = meta.story({
  name: "With Undo",
  render: () => <UndoExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete 3 Rows" }));
    const body = within(document.body);
    await waitFor(() => expect(body.getByRole("button", { name: "Undo" })).toBeVisible());
    await userEvent.click(body.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(body.getByText("Rows Restored")).toBeVisible());
  },
});

function TaskExample({ fast = false }: { fast?: boolean }) {
  const toast = useToast();
  const start = () => {
    const task = toast.task({
      title: "Exporting Report",
      description: "Payroll, November 2026",
      progress: 0,
    });
    let percent = 0;
    const timer = setInterval(
      () => {
        percent += 25;
        task.update({ progress: percent });
        if (percent >= 100) {
          clearInterval(timer);
          task.done({
            title: "Export Ready",
            description: "payroll-nov-2026.xlsx, 84 KB",
            action: { label: "Download", onClick: () => {} },
          });
        }
      },
      fast ? 80 : 600,
    );
  };
  return <Button onClick={start}>Export Report</Button>;
}

export const Task = meta.story({
  name: "Follows a Task",
  render: () => <TaskExample fast />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Export Report" }));
    const body = within(document.body);
    await waitFor(() => expect(body.getByText("Exporting Report")).toBeVisible());
    await waitFor(() => expect(body.getByText("Export Ready")).toBeVisible(), { timeout: 3000 });
    await expect(body.queryByText("Exporting Report")).toBeNull();
  },
});

function PromiseExample() {
  const toast = useToast();
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast.promise(new Promise((resolve) => setTimeout(resolve, 1200)), {
          loading: "Publishing Class Schedule…",
          success: "Class Schedule Published",
          error: "Couldn't Publish Class Schedule",
        })
      }
    >
      Publish Class Schedule
    </Button>
  );
}

function DialogExample() {
  const toast = useToast();
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Upload Files</DialogTrigger>
      <DialogContent
        title="Upload Files"
        footer={
          <Button
            onClick={() => toast.error("1 File Didn't Upload", { description: "Try again." })}
          >
            Upload
          </Button>
        }
      >
        <div className="h-dvh">The files go here.</div>
      </DialogContent>
    </Dialog>
  );
}
/** On a phone, the toast moves to the top, so the buttons of the dialog stay free. */
export const OverADialog = meta.story({
  // Also in the tests: Storybook gives the page the size of a phone.
  globals: { viewport: { value: "mobile2" } },
  render: () => <DialogExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Upload Files" }));
    const upload = await within(document.body).findByRole("button", { name: "Upload" });
    await waitFor(() => expect(upload).toBeVisible());
    await userEvent.click(upload);
    const title = await within(document.body).findByText("1 File Didn't Upload", {
      selector: "h2",
    });
    await waitFor(() => expect(title).toBeVisible());
    await settled();
    const button = upload.getBoundingClientRect();
    const over = document.elementFromPoint(
      button.left + button.width / 2,
      button.top + button.height / 2,
    );
    await expect(upload.contains(over)).toBe(true);
  },
});

export const Promise_ = meta.story({
  name: "From a Promise",
  render: () => <PromiseExample />,
});
