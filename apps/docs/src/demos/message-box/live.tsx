import { MessageBox } from "@vera-ui/editor";
import { sources } from "../letters";

export default function Example() {
  return (
    <MessageBox
      label="Reply to Diana Weatherby"
      mentions={sources}
      files
      onSend={() => new Promise((done) => setTimeout(done, 600))}
      className="w-120 max-w-full"
    />
  );
}
