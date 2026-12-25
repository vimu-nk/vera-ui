import { Button, SectionMessage } from "@vera-ui/react";

export default function Example() {
  return (
    <SectionMessage
      tone="danger"
      title="The Bank Refused 2 Payments"
      actions={
        <>
          <Button size="sm">Check the Accounts</Button>
          <Button size="sm" variant="ghost">
            Why Banks Refuse
          </Button>
        </>
      }
    >
      Arthur Reed and Grace Oakley haven't been paid. The other 210 payments went through.
    </SectionMessage>
  );
}
