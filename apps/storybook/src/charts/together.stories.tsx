import {
  AreaChart,
  BarChart,
  BarList,
  ChartFrame,
  Container,
  FormatProvider,
  KeyFigure,
  KeyFigureRow,
  LineChart,
  Meter,
  ProportionBar,
  Sparkline,
  StatusHistory,
  TargetBar,
} from "@vera-ui/react";
import preview from "../../.storybook/preview";
import {
  attendance,
  branches,
  energy,
  moves,
  onTime,
  payroll,
  payThisYear,
  sources,
  spending,
  terminals,
  USD,
} from "./data";

const meta = preview.meta({
  title: "Charts and Metrics/Everything Together",
  parameters: { layout: "padded" },
});
const money = { ...USD, compact: true };

export const PeopleAndPay = meta.story({
  name: "People and Pay",
  render: () => (
    <FormatProvider>
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <KeyFigureRow label="December at a Glance">
          <KeyFigure
            label="Net Pay So Far"
            value={291_000_000}
            type="currency"
            compact
            note="8 working days left"
          >
            <Sparkline
              label="Net Pay Over 12 Months"
              values={payThisYear.map((row) => row.pay)}
              shape="bars"
              unfinished
            />
          </KeyFigure>
          <KeyFigure
            label="Attendance"
            value={0.942}
            type="percent"
            trend={{ change: 0.012, comparison: "on November" }}
          >
            <Sparkline
              label="Attendance Over 11 Months"
              values={attendance.map((row) => row.newYork ?? null)}
              target={0.93}
            />
          </KeyFigure>
          <KeyFigure
            label="Late Payments"
            value={14}
            trend={{ change: -0.3, goodWhen: "down", comparison: "on November" }}
          />
          <KeyFigure label="Timesheets Approved" value={1182} note="of 1,240">
            <Meter value={1182} max={1240} label="Timesheets Approved" hideLabel />
          </KeyFigure>
        </KeyFigureRow>
        <div className="grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
          <ChartFrame title="Net Pay by Month">
            <BarChart
              data={payThisYear}
              x="month"
              series={[{ key: "pay", name: "Net Pay" }]}
              format={USD}
              unfinished
              references={[{ label: "Budget", at: 450_000_000 }]}
            />
          </ChartFrame>
          <Container title="Spending by Department">
            <BarList
              label="Spending by Department"
              items={spending.map((row) => ({ label: row.department, value: row.spent }))}
              format={money}
              showShare
            />
          </Container>
          <ChartFrame title="Attendance by Branch">
            <LineChart
              data={attendance}
              x="month"
              series={branches}
              format={{ type: "percent", decimals: 1 }}
              height={240}
            />
          </ChartFrame>
          <Container title="Budgets and Services">
            <div className="flex flex-col gap-6">
              <TargetBar
                label="Overtime Budget"
                value={28_400_000}
                target={32_000_000}
                goal="limit"
                format={money}
              />
              <ProportionBar
                label="Headcount by Contract"
                parts={[
                  { label: "Permanent", value: 842 },
                  { label: "Temporary", value: 214 },
                  { label: "Casual", value: 126 },
                ]}
              />
              <StatusHistory
                label="Bank Transfers"
                summary="1 failed"
                entries={payroll.map((row, i) => ({
                  label: new Date(`${row.month}-01`).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  }),
                  tone: i === 14 ? "danger" : "success",
                  text: i === 14 ? "Failed, sent again the next day" : "On time",
                }))}
              />
            </div>
          </Container>
        </div>
        <ChartFrame title="Office Energy by Source">
          <AreaChart data={energy} x="month" series={sources} unfinished height={220} />
        </ChartFrame>
      </div>
    </FormatProvider>
  ),
});

export const ShippingLine = meta.story({
  name: "Shipping Line",
  render: () => (
    <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-2">
      <ChartFrame title="Containers Moved by Week" footer="In TEU">
        <BarChart
          data={moves}
          x="week"
          series={terminals}
          layout="stacked"
          unfinished
          height={240}
        />
      </ChartFrame>
      <ChartFrame title="Vessels on Time">
        <LineChart
          data={onTime}
          x="month"
          series={[
            { key: "ours", name: "Our Line" },
            { key: "market", name: "Market" },
          ]}
          format={{ type: "percent", decimals: 0 }}
          height={240}
        />
      </ChartFrame>
      <Container title="Yard Blocks" className="lg:col-span-2">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ["Block A, Dry", 412, 480],
              ["Block B, Dry", 455, 480],
              ["Block C, Reefer", 88, 120],
              ["Block D, Empty", 190, 360],
            ] as const
          ).map(([name, value, max]) => (
            <Meter
              key={name}
              label={name}
              value={value}
              max={max}
              valueText={`${value} of ${max}`}
              appearance="upright-chips"
              size="md"
              limits={[{ from: max * 0.92, tone: "danger", label: "Almost Full" }]}
            />
          ))}
        </div>
      </Container>
    </div>
  ),
});
