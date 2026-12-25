import { Card, ScrollArea } from "@vera-ui/react";

export default function Example() {
  return (
    <ScrollArea
      label="Branches"
      direction="horizontal"
      scrollbar="always"
      className="w-96 max-w-full"
    >
      <div className="flex w-max gap-3 pb-3">
        {["New York", "Albany", "Raleigh", "Boston", "Miami", "Portland"].map((city) => (
          <Card key={city} title={city} className="w-36">
            Open until 6 pm
          </Card>
        ))}
      </div>
    </ScrollArea>
  );
}
