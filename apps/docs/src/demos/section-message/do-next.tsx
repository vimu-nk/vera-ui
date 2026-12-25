import { SectionMessage } from "@vera-ui/react";

export default function Example() {
  return (
    <SectionMessage tone="danger" title="This Invoice Has No Order Number">
      Add it, and accounts can pay the invoice today.
    </SectionMessage>
  );
}
