import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Field,
  NumberInput,
  TextInput,
} from "@vera-ui/react";

export default function Example() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Edit Employee</DialogTrigger>
      <DialogContent
        title="Edit Employee"
        description="Changes count from the next payroll on."
        footer={
          <>
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Save Changes</DialogClose>
          </>
        }
      >
        <div className="grid gap-4">
          <Field label="Full Name">
            <TextInput defaultValue="Nicole Parker" />
          </Field>
          <Field label="Hours a Week">
            <NumberInput defaultValue={38} min={0} max={48} />
          </Field>
        </div>
      </DialogContent>
    </Dialog>
  );
}
