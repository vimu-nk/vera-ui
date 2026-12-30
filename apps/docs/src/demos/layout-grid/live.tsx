import { BarChart, Container, GridItem, ItemList, KeyFigure, LayoutGrid } from "@vera-ui/react";

const sent = [
  { day: "Mon", orders: 62 },
  { day: "Tue", orders: 78 },
  { day: "Wed", orders: 55 },
  { day: "Thu", orders: 90 },
  { day: "Fri", orders: 70 },
];
const comparison = "on last week";

export default function Example() {
  return (
    <LayoutGrid>
      <GridItem span="quarter">
        <KeyFigure
          label="Open Orders"
          value={38}
          trend={{ change: -0.14, goodWhen: "down", comparison }}
        />
      </GridItem>
      <GridItem span="quarter">
        <KeyFigure label="Late" value={5} trend={{ change: 0.25, goodWhen: "down", comparison }} />
      </GridItem>
      <GridItem span="quarter">
        <KeyFigure label="Sent Today" value={24} trend={{ change: 0.09, comparison }} />
      </GridItem>
      <GridItem span="quarter">
        <KeyFigure
          label="Returned"
          value={3}
          trend={{ change: -0.4, goodWhen: "down", comparison }}
        />
      </GridItem>
      <GridItem span="two-thirds">
        <Container title="Sent This Week">
          <BarChart
            label="Sent This Week"
            data={sent}
            x="day"
            series={[{ key: "orders", name: "Orders" }]}
            height={200}
          />
        </Container>
      </GridItem>
      <GridItem span="third">
        <Container title="Waiting for You" padding="none">
          <ItemList
            label="Waiting for You"
            items={[
              { id: "4471", title: "Lansdowne Traders", description: "Order 4471" },
              { id: "4468", title: "Beckett Motors", description: "Order 4468" },
              { id: "4460", title: "Northgate Foods", description: "Order 4460" },
            ]}
          />
        </Container>
      </GridItem>
    </LayoutGrid>
  );
}
