import { Button, EmptyState } from "@vera-ui/react";

export default function Example() {
  return (
    <EmptyState
      size="sm"
      headingLevel={4}
      title="No Pay Stubs Yet"
      actions={
        <Button size="sm" variant="secondary">
          See Pay Days
        </Button>
      }
    >
      Your first one arrives here on December 29.
    </EmptyState>
  );
}
