import { Button, EmptyState } from "@vera-ui/react";

export default function Example() {
  return (
    <EmptyState
      title="No Vehicles Yet"
      actions={
        <>
          <Button>Add Vehicle</Button>
          <Button variant="secondary">Import a List</Button>
        </>
      }
    >
      Add the vans and trucks that your workshop looks after, one by one or from a file.
    </EmptyState>
  );
}
