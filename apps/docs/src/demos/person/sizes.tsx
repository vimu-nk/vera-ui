import { Person } from "@vera-ui/react";
import { faces } from "../pictures";

export default function Example() {
  return (
    <div className="grid gap-6">
      <Person size="sm" name="Tom Beckett" image={faces.tom} />
      <Person size="md" name="Tom Beckett" description="Line Manager" image={faces.tom} />
      <Person size="lg" name="Tom Beckett" description="Line Manager, Albany" image={faces.tom} />
    </div>
  );
}
