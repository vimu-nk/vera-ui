import type { File } from "@phosphor-icons/react";
import { Field, FileUpload, type UploadHelpers } from "@vera-ui/react";

const send = async (file: File, { onProgress, signal }: UploadHelpers) => {
  for (let percent = 0; percent <= 100 && !signal.aborted; percent += 10) {
    onProgress(percent);
    await new Promise((done) => setTimeout(done, 200));
    if (file.name.includes("2") && percent === 60) throw new Error("The connection dropped.");
  }
};

export default function Example() {
  return (
    <Field
      label="Receipts"
      description="Nothing leaves your computer in this example."
      className="w-96 max-w-full"
    >
      <FileUpload
        onUpload={send}
        hint='A file with a "2" in its name fails, so you can see that too.'
      />
    </Field>
  );
}
