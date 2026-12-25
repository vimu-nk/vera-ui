import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
  Button,
  ButtonGroup,
  ConfirmPopover,
} from "@vera-ui/react";

export default function Example() {
  return (
    <ButtonGroup>
      <ConfirmPopover title="Remove This Line?" confirmLabel="Remove" onConfirm={() => undefined}>
        <Button variant="secondary">Remove Line</Button>
      </ConfirmPopover>
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="secondary" />}>
          Delete Invoice
        </AlertDialogTrigger>
        <AlertDialogContent
          tone="danger"
          title="Delete Invoice 2087?"
          description="Its two reminders are deleted as well. This can't be undone."
          actionLabel="Delete Invoice"
        />
      </AlertDialog>
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="secondary" />}>
          Delete Depot
        </AlertDialogTrigger>
        <AlertDialogContent
          tone="danger"
          title="Delete the Depot in Camden?"
          description="Its 14 vehicles and 380 orders go with it."
          actionLabel="Delete Depot"
          confirmText="Camden"
        />
      </AlertDialog>
    </ButtonGroup>
  );
}
