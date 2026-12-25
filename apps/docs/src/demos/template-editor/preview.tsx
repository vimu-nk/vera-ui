import { TemplateEditor } from "@vera-ui/editor";
import { hires, letter, letterFields } from "../letters";

export default function Example() {
  return (
    <TemplateEditor
      label="Offer Letter"
      defaultView="preview"
      defaultValue={letter}
      fields={letterFields}
      samples={hires.toReversed()}
      tools={["bold", "italic"]}
    />
  );
}
