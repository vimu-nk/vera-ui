import {
  ActionBar,
  Button,
  DatePicker,
  Field,
  FormLayout,
  FormSection,
  FullScreenTask,
  TextInput,
} from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  return (
    <FullScreenTask
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setNote("");
      }}
      dirty={note !== ""}
      trigger={<Button>New Booking</Button>}
      title="New Booking"
      note="Lansdowne Traders"
      footer={
        <ActionBar>
          <Button onClick={() => setOpen(false)}>Book the Bay</Button>
        </ActionBar>
      }
    >
      <FormLayout>
        <FormSection title="Delivery" description="Type something, and then try to close this.">
          <Field label="What Is Coming">
            <TextInput value={note} onValueChange={setNote} />
          </Field>
          <Field label="Day">
            <DatePicker />
          </Field>
        </FormSection>
      </FormLayout>
    </FullScreenTask>
  );
}
