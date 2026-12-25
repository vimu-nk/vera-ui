import { Button, SectionMessage } from "@vera-ui/react";

export default function Example() {
  return (
    <SectionMessage
      title="Payroll Closes in 2 Days"
      tone="warning"
      className="w-[34rem] max-w-full"
      actions={
        <Button size="sm" variant="secondary">
          See Who Is Missing
        </Button>
      }
    >
      Six people haven't sent their hours yet. They are paid in January if nothing arrives by
      Friday.
    </SectionMessage>
  );
}
