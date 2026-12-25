import { RichTextView } from "@vera-ui/editor/view";
import { details, notice } from "../letters";

export default function Example() {
  return <RichTextView value={notice} mentionDetails={details} />;
}
