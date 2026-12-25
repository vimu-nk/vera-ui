import { Container, GridItem, ItemList, KeyFigure, KeyValueList, LayoutGrid } from "@vera-ui/react";

export default function Example() {
  return (
    <LayoutGrid>
      <GridItem span="quarter">
        <KeyFigure label="Open Orders" value={38} />
      </GridItem>
      <GridItem span="quarter">
        <KeyFigure label="Late" value={5} />
      </GridItem>
      <GridItem span="quarter">
        <KeyFigure label="Sent Today" value={24} />
      </GridItem>
      <GridItem span="quarter">
        <KeyFigure label="Returned" value={3} />
      </GridItem>
      <GridItem span="half">
        <Container title="Waiting for You" padding="none">
          <ItemList
            label="Waiting for You"
            items={[
              { id: "4471", title: "Lansdowne Traders", description: "Order 4471" },
              { id: "4468", title: "Beckett Motors", description: "Order 4468" },
            ]}
          />
        </Container>
      </GridItem>
      <GridItem span="half">
        <Container title="This Week">
          <KeyValueList
            layout="beside"
            items={[
              { label: "Sent", value: "96" },
              { label: "Returned", value: "3" },
            ]}
          />
        </Container>
      </GridItem>
    </LayoutGrid>
  );
}
