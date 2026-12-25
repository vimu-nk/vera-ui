import { Field, SaveBar, TextInput } from "@vera-ui/react";
import { useState } from "react";

const start = { name: "Vera Works", email: "office@example.com" };

export default function Example() {
  const [base, setBase] = useState(start);
  const [now, setNow] = useState(start);
  const changes = Number(now.name !== base.name) + Number(now.email !== base.email);
  return (
    <div className="flex min-h-80 w-[34rem] max-w-full flex-col gap-4">
      <Field label="Company Name">
        <TextInput value={now.name} onValueChange={(name) => setNow({ ...now, name })} />
      </Field>
      <Field label="Email for Invoices">
        <TextInput value={now.email} onValueChange={(email) => setNow({ ...now, email })} />
      </Field>
      <div className="flex-1" />
      <SaveBar
        position="sticky"
        warnOnLeave={false}
        dirty={changes > 0}
        changes={changes}
        onDiscard={() => setNow(base)}
        onSave={async () => {
          await new Promise((done) => setTimeout(done, 800));
          setBase(now);
        }}
      />
    </div>
  );
}
