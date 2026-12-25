import { Button, Result } from "@vera-ui/react";

export default function Example() {
  return (
    <Result
      status="warning"
      title="Imported, Except 12 Rows"
      focusOnMount={false}
      headingLevel={3}
      actions={
        <>
          <Button>Fix the 12 Rows</Button>
          <Button variant="secondary">See the 2,388 Employees</Button>
        </>
      }
    >
      2,388 employees are in. The other 12 have no start date, and nothing was saved for them.
    </Result>
  );
}
