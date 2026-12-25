import { SectionMessage } from "@vera-ui/react";

export default function Example() {
  return (
    <SectionMessage tone="danger" title="Error">
      The invoice is not valid.
    </SectionMessage>
  );
}
