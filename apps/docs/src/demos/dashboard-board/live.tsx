import { ChartBar, Coins, Receipt, Users } from "@phosphor-icons/react";
import {
  BarChart,
  BarList,
  type BoardCard,
  DashboardBoard,
  FormattedValue,
  Meter,
} from "@vera-ui/react";
import { MONEY, payroll, spending } from "../business";

const cards: BoardCard[] = [
  {
    id: "pay",
    title: "Net Pay by Month",
    description: "What went to employees this year.",
    icon: ChartBar,
    sizes: ["large", "medium", "wide"],
    content: (size) => (
      <BarChart
        label="Net Pay by Month"
        data={payroll}
        x="month"
        series={[{ key: "pay", name: "Net Pay" }]}
        format={MONEY}
        height={size === "large" ? 250 : 80}
      />
    ),
  },
  {
    id: "late",
    title: "Late Invoices",
    description: "How many customers should have paid by now.",
    icon: Receipt,
    sizes: ["small", "medium"],
    content: (
      <span className="type-metric-02">
        <FormattedValue value={14} />
      </span>
    ),
  },
  {
    id: "team",
    title: "At Work Today",
    description: "Who has checked in.",
    icon: Users,
    sizes: ["small", "medium"],
    content: (
      <div className="grid gap-2">
        <span className="type-metric-02">78 of 86</span>
        <Meter value={78} max={86} label="At Work Today" hideLabel showValue={false} />
      </div>
    ),
  },
  {
    id: "spending",
    title: "Spending by Department",
    description: "This month so far.",
    icon: Coins,
    sizes: ["tall", "large"],
    content: (
      <BarList
        label="Spending by Department"
        items={spending.map((each) => ({ label: each.department, value: each.spent }))}
        format={{ compact: true }}
      />
    ),
  },
];

export default function Example() {
  return (
    <DashboardBoard
      label="My Dashboard"
      cards={cards}
      defaultLayout={[
        { id: "pay", size: "large" },
        { id: "late", size: "small" },
        { id: "team", size: "small" },
      ]}
    />
  );
}
