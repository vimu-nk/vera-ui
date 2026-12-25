import { Bell, EnvelopeSimple } from "@phosphor-icons/react";
import { Accordion, AccordionItem } from "@vera-ui/react";

export default function Example() {
  return (
    <Accordion multiple={false} defaultValue={["email"]} className="w-[28rem] max-w-full">
      <AccordionItem value="email" title="Email" icon={EnvelopeSimple}>
        One email a day, at 7:00 AM.
      </AccordionItem>
      <AccordionItem value="app" title="In the App" icon={Bell}>
        Everything that concerns your depot.
      </AccordionItem>
    </Accordion>
  );
}
