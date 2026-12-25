import { User } from "@phosphor-icons/react";
import { Field, Icon, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Field label="Company Page">
        <TextInput prefix="vera-works.com/" defaultValue="albany-depot" />
      </Field>
      <Field label="Vehicle Weight">
        <TextInput suffix="kg" inputMode="numeric" defaultValue="3,500" width={8} />
      </Field>
      <Field label="Contact Person">
        <TextInput startIcon={<Icon icon={User} />} defaultValue="Nicole Parker" />
      </Field>
    </div>
  );
}
