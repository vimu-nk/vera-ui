import { Button, Result } from "@vera-ui/react";

export default function Example() {
  return (
    <Result
      status="success"
      title="Payroll Sent"
      focusOnMount={false}
      headingLevel={3}
      actions={
        <>
          <Button>See the Pay Stubs</Button>
          <Button variant="secondary">Back to Payroll</Button>
        </>
      }
      details={<p className="text-center type-body-01">Reference VW-2026-12</p>}
    >
      212 people get $268,144 on December 29. They hear about it by email today.
    </Result>
  );
}
