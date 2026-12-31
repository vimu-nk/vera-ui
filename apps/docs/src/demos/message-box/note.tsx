import { MessageBox } from "@vera-ui/editor";
import { sources } from "../letters";

export default function Example() {
  return (
    <MessageBox
      label="Internal Note"
      placeholder="Write a note"
      submitLabel="Save Note"
      tone="note"
      mentions={sources}
      onSend={() => undefined}
      className="w-120 max-w-full"
    />
  );
}
