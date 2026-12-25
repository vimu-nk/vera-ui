import { Accordion, AccordionItem } from "@vera-ui/react";

export default function Example() {
  return (
    <Accordion className="w-[28rem] max-w-full" defaultValue={["hours"]}>
      <AccordionItem value="hours" title="Working Hours" summary="37.5 hours a week">
        Monday to Friday, from 8:30 AM to 5:00 PM, with an hour for lunch.
      </AccordionItem>
      <AccordionItem value="pay" title="Pay" summary="Monthly, bank transfer">
        Paid on the 25th. If that is a weekend, on the Friday before.
      </AccordionItem>
      <AccordionItem value="leave" title="Leave" summary="25 days a year">
        New days are added on January 1. Five can move to the next year.
      </AccordionItem>
    </Accordion>
  );
}
