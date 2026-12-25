import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Field,
  TextInput,
  useDialog,
} from "@vera-ui/react";
import { useState } from "react";

function Save() {
  const { close } = useDialog();
  return <Button onClick={close}>Save Name</Button>;
}

export default function Example() {
  const [name, setName] = useState("Bay 3");
  return (
    <Dialog dirty={name !== "Bay 3"} onOpenChange={() => setName("Bay 3")}>
      <DialogTrigger render={<Button variant="secondary" />}>Rename Bay</DialogTrigger>
      <DialogContent
        size="sm"
        title="Rename Bay"
        footer={
          <>
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <Save />
          </>
        }
      >
        <Field label="Name" description="Change it, and then press Cancel.">
          <TextInput value={name} onValueChange={setName} />
        </Field>
      </DialogContent>
    </Dialog>
  );
}
