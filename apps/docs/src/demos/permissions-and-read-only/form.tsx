import { Button, Container, KeyValueList, SectionMessage, SensitiveValue } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [asked, setAsked] = useState(false);
  return (
    <div className="mx-auto grid max-w-xl gap-4">
      <SectionMessage
        title="You Can Read This, Not Change It"
        actions={
          <Button size="sm" variant="secondary" disabled={asked} onClick={() => setAsked(true)}>
            {asked ? "Grace Has Your Question" : "Ask for Access"}
          </Button>
        }
      >
        Grace Oakley and the finance team look after suppliers.
      </SectionMessage>
      <Container title="Beckett Motors">
        <KeyValueList
          columns={2}
          items={[
            { label: "Payment Terms", value: "30 days" },
            { label: "Discount", value: "4%" },
            { label: "Contact", value: "Tom Beckett", copy: "Tom Beckett" },
            {
              label: "Bank Account",
              value: (
                <SensitiveValue label="Bank Account" value="60-16-13 31926819" ending="6819" />
              ),
            },
          ]}
        />
      </Container>
    </div>
  );
}
