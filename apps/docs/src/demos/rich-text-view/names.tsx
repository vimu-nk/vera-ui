import { RichTextView } from "@vera-ui/editor/view";
import { at, details, doc, inv, p } from "../letters";

export default function Example() {
  return (
    <RichTextView
      size="sm"
      me="nancy"
      mentionDetails={details}
      value={doc(p(at("nancy"), " can you call ", at("diana"), " about ", inv("inv-2087"), "?"))}
    />
  );
}
