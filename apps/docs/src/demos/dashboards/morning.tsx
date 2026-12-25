import {
  BarChart,
  ChartFrame,
  Container,
  GridItem,
  ItemList,
  KeyFigure,
  LayoutGrid,
  TargetBar,
} from "@vera-ui/react";
import { payroll, SHORT } from "../business";

export default function Example() {
  return (
    <LayoutGrid>
      <GridItem span="half">
        <KeyFigure
          label="Unpaid Invoices"
          value={92_800}
          type="currency"
          href="/invoices"
          trend={{ change: -0.12, goodWhen: "down", comparison: "on last month" }}
        />
      </GridItem>
      <GridItem span="half">
        <KeyFigure label="Overtime This Month" value={28_400} type="currency">
          <TargetBar
            label="Overtime This Month"
            value={28_400}
            target={32_000}
            goal="limit"
            format={SHORT}
            hideLabel
          />
        </KeyFigure>
      </GridItem>
      <GridItem span="half">
        <Container title="Waiting for You" padding="none">
          <ItemList
            label="Waiting for You"
            items={[
              {
                id: "1",
                title: "Payroll closes tomorrow",
                description: "Six timesheets are missing",
                href: "/payroll",
              },
              {
                id: "2",
                title: "3 invoices are 60 days late",
                description: "$41,200 in total",
                href: "/invoices",
              },
              {
                id: "3",
                title: "UTT-6173 needs a new test",
                description: "Before December 30",
                href: "/vehicles",
              },
            ]}
          />
        </Container>
      </GridItem>
      <GridItem span="half">
        <ChartFrame title="Net Pay by Month">
          <BarChart
            data={payroll}
            x="month"
            series={[{ key: "pay", name: "Net Pay" }]}
            format={SHORT}
            height={150}
            unfinished
          />
        </ChartFrame>
      </GridItem>
    </LayoutGrid>
  );
}
