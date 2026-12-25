import { Container, KeyValueList, RecordPresence } from "@vera-ui/react";

export default function Example() {
  return (
    <Container
      title="Diana Holt"
      className="mx-auto max-w-xl"
      actions={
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
      }
    >
      <KeyValueList
        columns={2}
        items={[
          { label: "Job Title", value: "Driver" },
          { label: "Works In", value: "Albany" },
        ]}
      />
    </Container>
  );
}
