import { Button, Result } from "@vera-ui/react";

export default function Example() {
  return (
    <Result
      status="error"
      title="The Bank Didn't Answer"
      focusOnMount={false}
      headingLevel={3}
      actions={
        <>
          <Button>Try Again</Button>
          <Button variant="secondary">Save for Later</Button>
        </>
      }
    >
      No money has moved. Everything you filled in is still here.
    </Result>
  );
}
