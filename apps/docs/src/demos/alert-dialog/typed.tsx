import { AlertDialog, AlertDialogContent, AlertDialogTrigger, Button } from "@vera-ui/react";

export default function Example() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="secondary" />}>Delete Depot</AlertDialogTrigger>
      <AlertDialogContent
        tone="danger"
        title="Delete the Depot in Camden?"
        description="Its 14 vehicles and 380 orders go with it."
        actionLabel="Delete Depot"
        confirmText="Camden"
      />
    </AlertDialog>
  );
}
