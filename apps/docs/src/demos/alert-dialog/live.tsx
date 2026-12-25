import { AlertDialog, AlertDialogContent, AlertDialogTrigger, Button } from "@vera-ui/react";

export default function Example() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="danger" />}>Delete Pay Stubs</AlertDialogTrigger>
      <AlertDialogContent
        tone="danger"
        title="Delete 12 Pay Stubs?"
        description="Employees can't open them any more. This can't be undone."
        actionLabel="Delete Pay Stubs"
      />
    </AlertDialog>
  );
}
