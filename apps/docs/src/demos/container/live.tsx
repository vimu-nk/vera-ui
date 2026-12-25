import { Button, Container, KeyValueList } from "@vera-ui/react";

export default function Example() {
  return (
    <Container
      title="Pay Details"
      description="Used from the next payday on."
      className="w-[28rem] max-w-full"
      actions={
        <Button variant="secondary" size="sm">
          Edit
        </Button>
      }
    >
      <KeyValueList
        columns={2}
        items={[
          { label: "Salary", value: "$38,400 a year" },
          { label: "Paid", value: "Monthly, bank transfer" },
        ]}
      />
    </Container>
  );
}
