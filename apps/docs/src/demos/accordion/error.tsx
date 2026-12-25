import { Accordion, AccordionItem } from "@vera-ui/react";

export default function Example() {
  return (
    <Accordion variant="boxed" className="w-[28rem] max-w-full">
      <AccordionItem value="person" title="Person" summary="Arthur Reed">
        Name, address and birthday.
      </AccordionItem>
      <AccordionItem value="bank" title="Bank Account" error="Add the routing number">
        Routing number and account number.
      </AccordionItem>
    </Accordion>
  );
}
