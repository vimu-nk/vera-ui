import { Card, LayoutGrid } from "@vera-ui/react";

export default function Example() {
  return (
    <LayoutGrid min="12rem">
      {["New York", "Albany", "Raleigh", "Boston", "Miami"].map((city) => (
        <Card key={city} title={city}>
          Open until 6 pm
        </Card>
      ))}
    </LayoutGrid>
  );
}
