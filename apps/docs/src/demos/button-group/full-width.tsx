import { Button, ButtonGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="w-72 max-w-full rounded-container border border-border-subtle-01 bg-layer-01 p-4">
      <p className="mb-4 type-body-01">Kevin wants to swap Saturday's shift with you.</p>
      <ButtonGroup fullWidth aria-label="Shift Swap">
        <Button variant="secondary">Say No</Button>
        <Button>Swap Shifts</Button>
      </ButtonGroup>
    </div>
  );
}
