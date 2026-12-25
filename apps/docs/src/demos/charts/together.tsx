import {
  BarChart,
  BarList,
  ChartFrame,
  Container,
  KeyFigure,
  KeyFigureRow,
  LineChart,
  Meter,
} from "@vera-ui/react";
import { attendance, branches, MONEY, PERCENT, payroll, SHORT, spending } from "../business";

export default function Example() {
  return (
    <div className="flex flex-col gap-4">
      <KeyFigureRow label="November at a Glance">
        <KeyFigure
          label="Net Pay"
          value={468_000}
          type="currency"
          compact
          trend={{ change: -0.008, goodWhen: "neutral", comparison: "on October" }}
        />
        <KeyFigure
          label="Late Payments"
          value={14}
          trend={{ change: -0.3, goodWhen: "down", comparison: "on October" }}
        />
        <KeyFigure label="Timesheets Approved" value={182} note="of 240">
          <Meter value={182} max={240} label="Timesheets Approved" hideLabel />
        </KeyFigure>
      </KeyFigureRow>
      <ChartFrame title="Net Pay by Month">
        <BarChart
          data={payroll}
          x="month"
          series={[{ key: "pay", name: "Net Pay" }]}
          format={MONEY}
          references={[{ label: "Budget", at: 450_000 }]}
          height={220}
          unfinished
        />
      </ChartFrame>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <ChartFrame title="Attendance by Branch">
          <LineChart data={attendance} x="month" series={branches} format={PERCENT} height={220} />
        </ChartFrame>
        <Container title="Spending by Department">
          <BarList
            label="Spending by Department"
            items={spending.map((row) => ({ label: row.department, value: row.spent }))}
            format={SHORT}
          />
        </Container>
      </div>
    </div>
  );
}
