import { AlertDialog, AlertDialogContent, AlertDialogTrigger, Button } from "@vera-ui/react";

export default function Example() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="secondary" />}>Send Payroll</AlertDialogTrigger>
      <AlertDialogContent
        title="Send $268,144 to 212 People?"
        description="The money leaves the commercial account tonight."
        actionLabel="Send Payroll"
        onAction={() => new Promise((done) => setTimeout(done, 1800))}
      />
    </AlertDialog>
  );
}
