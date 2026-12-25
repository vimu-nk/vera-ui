import { MessageBox } from "@vera-ui/editor";
import { at, doc, inv, p, sources } from "../letters";

export default function Example() {
  return (
    <MessageBox
      mentions={sources}
      defaultValue={doc(p(at("marcus"), " can you check ", inv("inv-2087"), " with "))}
      onSend={() => undefined}
      className="w-120 max-w-full"
    />
  );
}
