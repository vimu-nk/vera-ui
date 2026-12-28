import { Avatar, Button, Field, Fieldset, TextInput } from "@vera-ui/react";
import { faces } from "../pictures";

export default function Example() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Field label="Name">
        <TextInput defaultValue="Nicole Parker" />
      </Field>
      <Fieldset legend="Photo" size="field" optional>
        <div className="flex items-center gap-3">
          <Avatar name="Nicole Parker" image={faces.nicole} size="xl" decorative />
          <Button variant="secondary">Change</Button>
          <Button variant="danger-quiet">Remove</Button>
        </div>
      </Fieldset>
    </div>
  );
}
