import { RichTextEditor } from "@vera-ui/editor";
import { notice, sources } from "../letters";

export default function Example() {
  return <RichTextEditor label="Notice" defaultValue={notice} mentions={sources} />;
}
