import { RecordPresence } from "@vera-ui/react";

export default function Example() {
  return (
    <RecordPresence
      people={[
        {
          id: "1",
          name: "Arthur Reed",
          description: "Payroll",
          doing: "editing",
          part: "Pay Details",
        },
        { id: "2", name: "Grace Oakley", description: "People Team" },
      ]}
    />
  );
}
