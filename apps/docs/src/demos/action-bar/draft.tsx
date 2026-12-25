import { ActionBar, Button } from "@vera-ui/react";

export default function Example() {
  return (
    <ActionBar start={<Button variant="ghost">Save as Draft</Button>}>
      <Button variant="secondary">Cancel</Button>
      <Button>Add Employee</Button>
    </ActionBar>
  );
}
