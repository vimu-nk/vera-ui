import { Field, SaveBar, Switch, TextInput } from "@vera-ui/react";
import { useState } from "react";

const saved = { name: "Bay 4", bookable: true };

export default function Example() {
  const [base, setBase] = useState(saved);
  const [values, setValues] = useState(saved);
  const changes = Number(values.name !== base.name) + Number(values.bookable !== base.bookable);
  return (
    <div className="flex min-h-72 w-[34rem] max-w-full flex-col gap-4">
      <Field label="Bay Name" description="Change it, and look at the bottom.">
        <TextInput value={values.name} onValueChange={(name) => setValues({ ...values, name })} />
      </Field>
      <Switch
        label="Bookable Online"
        checked={values.bookable}
        onCheckedChange={(bookable) => setValues({ ...values, bookable })}
      />
      <div className="flex-1" />
      <SaveBar
        position="sticky"
        warnOnLeave={false}
        dirty={changes > 0}
        changes={changes}
        onDiscard={() => setValues(base)}
        onSave={() => setBase(values)}
      />
    </div>
  );
}
