import { TemplateEditor } from "@vera-ui/editor";
import { hires, letter, letterFields } from "../letters";

export default function Example() {
  return (
    <TemplateEditor
      label="Offer Letter"
      defaultValue={letter}
      fields={letterFields}
      samples={hires}
      tools={["headings", "bold", "italic", "link", "lists"]}
    />
  );
}
