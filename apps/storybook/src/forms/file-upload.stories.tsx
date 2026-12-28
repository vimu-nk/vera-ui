import { Button, Field, FileUpload, TextInput, type UploadHelpers } from "@vera-ui/react";
import { expect, fn, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

/** Pretends to upload: progress over about a second, and files named "fail" fail. */
function fakeUpload(file: File, { onProgress, signal }: UploadHelpers): Promise<void> {
  return new Promise((resolve, reject) => {
    let percent = 0;
    const timer = window.setInterval(() => {
      percent += 20;
      onProgress(percent);
      if (percent >= 100) {
        window.clearInterval(timer);
        if (file.name.includes("fail")) reject(new Error("The server did not respond. Try again."));
        else resolve();
      }
    }, 150);
    signal.addEventListener("abort", () => window.clearInterval(timer));
  });
}

const meta = preview.meta({
  title: "Forms/File Upload",
  component: FileUpload,
  args: {
    onUpload: fakeUpload,
    onFilesChange: fn(),
    accept: ".pdf,.jpg,.png",
    maxSize: 5_000_000,
    hint: "PDF, JPG or PNG, up to 5 MB each.",
  },
  render: (args) => (
    <div className="w-[32rem] max-w-full">
      <FileUpload {...args} />
    </div>
  ),
});

export const Dropzone = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("Choose Files");
    await userEvent.upload(input, [
      new File(["receipt"], "fuel-receipt.pdf", { type: "application/pdf" }),
      new File(["x"], "fail-scan.png", { type: "image/png" }),
      new File([new Uint8Array(6_000_000)], "site-photo.jpg", { type: "image/jpeg" }),
    ]);
    await waitFor(() => expect(canvas.getByText("This file is larger than 5.0 MB.")).toBeVisible());
    await waitFor(() => expect(canvas.getByText("Uploaded")).toBeVisible(), { timeout: 4000 });
    await waitFor(
      () => expect(canvas.getByText("The server did not respond. Try again.")).toBeVisible(),
      { timeout: 4000 },
    );
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Retry fail-scan.png" })).toBeVisible(),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Remove site-photo.jpg" }));
    await expect(canvas.queryByText("site-photo.jpg")).toBeNull();
  },
});

export const ButtonOnly = meta.story({
  name: "Button only",
  args: { variant: "button", multiple: false, accept: ".csv", hint: "A CSV file of timesheets." },
  render: (args) => (
    <Field label="Import Timesheets">
      <FileUpload {...args} />
    </Field>
  ),
});

/** Rows of the app: every file gets a name before all of them are sent. */
export const OwnRows = meta.story({
  args: {
    onUpload: undefined,
    renderFile: (item, { remove }) => (
      <div className="flex min-w-0 flex-1 items-end gap-3">
        <Field label={`Title of ${item.file.name}`} error={item.error} className="min-w-0 flex-1">
          <TextInput defaultValue={item.file.name.replace(/\.\w+$/, "")} />
        </Field>
        <Button variant="secondary" onClick={remove} aria-label={`Remove ${item.file.name}`}>
          Remove
        </Button>
      </div>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.upload(canvas.getByLabelText("Choose Files"), [
      new File(["a"], "week-1.pdf", { type: "application/pdf" }),
      new File(["b"], "week-2.pdf", { type: "application/pdf" }),
    ]);
    const first = await canvas.findByRole("textbox", { name: "Title of week-1.pdf" });
    await userEvent.type(first, " Slides");
    await expect(first).toHaveValue("week-1 Slides");
    await userEvent.click(canvas.getByRole("button", { name: "Remove week-2.pdf" }));
    await expect(canvas.queryByRole("textbox", { name: "Title of week-2.pdf" })).toBeNull();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1);
    await waitFor(() => expect(canvas.getByRole("listitem")).toBeVisible());
  },
});

/** A limit counted in steps of 1024 reads the same as in the hint. */
export const LimitInStepsOf1024 = meta.story({
  args: { onUpload: undefined, maxSize: 25 * 1024 * 1024, hint: "A PDF, up to 25 MB." },
  play: async ({ canvas, userEvent }) => {
    const file = new File([], "contract.pdf", { type: "application/pdf" });
    Object.defineProperty(file, "size", { value: 30 * 1024 * 1024 });
    await userEvent.upload(canvas.getByLabelText("Choose Files"), file);
    await waitFor(() => expect(canvas.getByText("This file is larger than 25 MB.")).toBeVisible());
    await expect(canvas.getByText("30 MB")).toBeVisible();
  },
});

export const Disabled = meta.story({ args: { disabled: true } });
