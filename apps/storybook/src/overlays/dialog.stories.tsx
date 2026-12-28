import {
  Button,
  ChoiceTiles,
  Container,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Divider,
  Field,
  Link,
  Select,
  TextInput,
  useDialog,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { departments } from "../forms/data";

const meta = preview.meta({
  title: "Overlays/Dialog",
  component: DialogContent,
});

function EmployeeForm() {
  const [name, setName] = useState("Kevin Jefferson");
  const saved = "Kevin Jefferson";
  return (
    <Dialog dirty={name !== saved}>
      <DialogTrigger render={<Button />}>Edit Employee</DialogTrigger>
      <DialogContent
        title="Edit Employee"
        description="Changes apply from the next payroll run."
        footer={<Footer />}
      >
        <div className="flex flex-col gap-4">
          <Field label="Full Name">
            <TextInput value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <Field label="Department">
            <Select items={departments} defaultValue="finance" />
          </Field>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Footer() {
  const { close } = useDialog();
  return (
    <>
      <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
      <Button onClick={close}>Save Changes</Button>
    </>
  );
}

export const Default = meta.story({
  name: "Form with unsaved-changes guard",
  render: () => <EmployeeForm />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Edit Employee" }));
    const dialog = await screen.findByRole("dialog", { name: "Edit Employee" });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.type(screen.getByRole("textbox", { name: "Full Name" }), " Jr");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    // Unsaved changes: it asks first instead of closing.
    const ask = await screen.findByRole("alertdialog", { name: "Discard Unsaved Changes?" });
    await waitFor(() => expect(ask).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Keep Editing" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await expect(screen.getByRole("dialog", { name: "Edit Employee" })).toBeVisible();
  },
});

function Steps() {
  const [step, setStep] = useState(1);
  const titles = ["Choose a Vehicle", "Pick a Time", "Confirm Booking"];
  return (
    <Dialog onOpenChange={(open) => open && setStep(1)}>
      <DialogTrigger render={<Button variant="secondary" />}>Book a Bay</DialogTrigger>
      <DialogContent
        title={titles[step - 1]}
        step={step}
        stepCount={3}
        footer={
          <>
            {step > 1 && (
              <Button variant="secondary" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button onClick={() => setStep(step + 1)}>Next</Button>
            ) : (
              <DialogClose render={<Button />}>Book Bay</DialogClose>
            )}
          </>
        }
      >
        {step === 1 && (
          <ChoiceTiles
            label="Vehicle"
            defaultValue="van"
            columns={2}
            options={[
              { value: "van", title: "Van", description: "Up to 3.5 t" },
              { value: "truck", title: "Truck", description: "Needs a heavy bay" },
            ]}
          />
        )}
        {step === 2 && (
          <Field label="Arrival Time" description="For example, 2:30 PM.">
            <TextInput width={8} defaultValue="9:00 AM" />
          </Field>
        )}
        {step === 3 && (
          <p className="text-text-primary">Van in Bay 2, New York Depot, tomorrow at 9:00 AM.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

export const WithSteps = meta.story({
  name: "Steps",
  render: () => <Steps />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Book a Bay" }));
    await waitFor(() => expect(screen.getByText("Step 1 of 3")).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Pick a Time" })).toBeVisible());
    await expect(screen.getByText("Step 2 of 3")).toBeVisible();
    // Let the slide finish before the accessibility check measures contrast.
    await Promise.all(
      screen
        .getByRole("dialog")
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished),
    );
  },
});

function UploadScan() {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog locked={busy} dirty>
      <DialogTrigger render={<Button variant="secondary" />}>Upload Scan</DialogTrigger>
      <DialogContent
        title="Upload Scan"
        size="sm"
        footer={
          <>
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <Button onClick={() => setBusy(!busy)}>{busy ? "Stop" : "Start"}</Button>
          </>
        }
      >
        <p className="text-text-primary">The scan is lost when this closes too early.</p>
      </DialogContent>
    </Dialog>
  );
}

/** People can type at once. The ✕ comes before the body, and is not where they start. */
export const StartsOnTheFirstField = meta.story({
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Edit Employee</DialogTrigger>
      <DialogContent title="Edit Employee" footer={<Button>Save Changes</Button>}>
        <Field label="Name">
          <TextInput defaultValue="Nicole Parker" />
        </Field>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole("button", { name: "Edit Employee" }).focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus());
    await waitFor(() => expect(screen.getByRole("dialog")).toBeVisible());
  },
});

/** A line above the footer says that the body goes on, and one under the title that it began. */
export const LongBody = meta.story({
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Read Terms</DialogTrigger>
      <DialogContent title="Terms of Use" footer={<Button>Accept</Button>}>
        <div className="flex flex-col gap-4">
          {Array.from({ length: 40 }, (_, i) => `${i + 1}. Keep a copy of every signed form.`).map(
            (line) => (
              <p key={line}>{line}</p>
            ),
          )}
          <Link href="#terms">Download the Terms</Link>
        </div>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Read Terms" }));
    const dialog = await screen.findByRole("dialog", { name: "Terms of Use" });
    await waitFor(() => expect(dialog).toBeVisible());
    const [header, body, footer] = Array.from(dialog.children) as HTMLElement[];
    const line = (el: HTMLElement | undefined, edge: "Top" | "Bottom") =>
      el && getComputedStyle(el)[`border${edge}Color`];
    const none = "rgba(0, 0, 0, 0)";
    await waitFor(() => expect(line(footer, "Top")).not.toBe(none));
    await expect(line(header, "Bottom")).toBe(none);
    body?.scrollTo({ top: body.scrollHeight });
    await waitFor(() => expect(line(header, "Bottom")).not.toBe(none));
    await waitFor(() => expect(line(footer, "Top")).toBe(none));
  },
});

/** While something runs, no way out works: not Escape, not the ✕, not a click beside it. */
export const Locked = meta.story({
  name: "Locked while something runs",
  render: () => <UploadScan />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Upload Scan" }));
    const dialog = await screen.findByRole("dialog", { name: "Upload Scan" });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    const close = screen.getByRole("button", { name: "Close" });
    await expect(close).toHaveAttribute("aria-disabled", "true");
    await expect(screen.getByRole("button", { name: "Cancel" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    close.focus();
    await expect(close).toHaveFocus();
    await userEvent.keyboard("{Escape}{Enter}");
    // It does not ask about unsaved changes either.
    await expect(screen.queryByRole("alertdialog")).toBeNull();
    await expect(dialog).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    await expect(close).not.toHaveAttribute("aria-disabled");
    await userEvent.click(close);
    const ask = await screen.findByRole("alertdialog");
    await waitFor(() => expect(ask).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Discard Changes" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});

const sizes = ["sm", "md", "lg", "full"] as const;

export const Sizes = meta.story({
  render: () => (
    <div className="flex gap-2">
      {sizes.map((size) => (
        <Dialog key={size}>
          <DialogTrigger render={<Button variant="secondary" />}>
            {size.toUpperCase()}
          </DialogTrigger>
          <DialogContent title={`Size ${size.toUpperCase()}`} size={size}>
            <p className="text-text-primary">
              Small for short questions, Medium for most forms, Large for wide content, Full for big
              jobs. Large and Full fill the screen on phones.
            </p>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  ),
});

export const QuietLines = meta.story({
  name: "Quiet lines show on it",
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Choose a File</DialogTrigger>
      <DialogContent title="Choose a File">
        <div className="flex flex-col gap-4 text-text-primary">
          <p>Notes</p>
          <Divider />
          <p>Answers</p>
          <div data-testid="area" className="rounded-container bg-layer-02 p-4">
            Only you can see this.
          </div>
          <Container title="Course Files">Three files, 12 MB</Container>
        </div>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Choose a File" }));
    const dialog = await screen.findByRole("dialog", { name: "Choose a File" });
    await waitFor(() => expect(dialog).toBeVisible());
    const { backgroundColor } = getComputedStyle(dialog);
    await expect(getComputedStyle(screen.getByRole("separator")).backgroundColor).not.toBe(
      backgroundColor,
    );
    await expect(getComputedStyle(screen.getByTestId("area")).backgroundColor).not.toBe(
      backgroundColor,
    );
  },
});

export const LongContent = meta.story({
  name: "Long content scrolls",
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Read Policy</DialogTrigger>
      <DialogContent
        title="Leave Policy"
        footer={<DialogClose render={<Button />}>I’ve Read This</DialogClose>}
      >
        {Array.from({ length: 14 }, (_, i) => `Section ${i + 1}`).map((section) => (
          <p key={section} className="mb-3 text-text-primary">
            {section}. Vacation builds up at 1.75 days a month and can be carried over up to ten
            days into the next year, with your manager’s approval.
          </p>
        ))}
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Read Policy" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Leave Policy" })).toBeVisible());
  },
});
