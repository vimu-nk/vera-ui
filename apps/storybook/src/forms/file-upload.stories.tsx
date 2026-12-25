import { Field, FileUpload, type UploadHelpers } from "@vera-ui/react";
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

export const Disabled = meta.story({ args: { disabled: true } });
