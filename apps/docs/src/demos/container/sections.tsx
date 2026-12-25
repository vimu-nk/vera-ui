import { Container, ContainerSection, KeyValueList } from "@vera-ui/react";

export default function Example() {
  return (
    <Container title="Scott Foster" className="w-96 max-w-full">
      <ContainerSection title="Contact">
        <KeyValueList items={[{ label: "Phone", value: "(716) 555-0133" }]} />
      </ContainerSection>
      <ContainerSection title="License">
        <KeyValueList items={[{ label: "Valid Until", value: "March 2, 2028" }]} />
      </ContainerSection>
    </Container>
  );
}
