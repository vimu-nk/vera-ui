import { X } from "@phosphor-icons/react";
import { Field, FileUpload, IconButton, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <FileUpload
      accept=".pdf"
      hint="PDF files. Give each one a title for your students."
      renderFile={({ file, error }, { remove }) => (
        <>
          <Field label="Title" description={file.name} error={error} className="min-w-0 flex-1">
            <TextInput defaultValue={file.name.replace(/\.pdf$/i, "")} />
          </Field>
          <IconButton icon={X} size="sm" label={`Remove ${file.name}`} onClick={remove} />
        </>
      )}
    />
  );
}
