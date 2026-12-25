import { RichTextEditor } from "@vera-ui/editor";
import { doc, p } from "../letters";

export default function Example() {
  return (
    <RichTextEditor
      label="About This Course"
      size="sm"
      rows={3}
      maxCount={120}
      tools={["bold", "italic", "lists"]}
      defaultValue={doc(p("Twelve evenings on bookkeeping for small stores. Bring your receipts."))}
      className="w-96 max-w-full"
    />
  );
}
