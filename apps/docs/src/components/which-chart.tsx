import { ArrowRight } from "@phosphor-icons/react";
import {
  AreaChart,
  BarChart,
  BarList,
  ControlChart,
  DivergingBar,
  DonutChart,
  DotPlot,
  FunnelChart,
  Histogram,
  Icon,
  KeyFigure,
  LineChart,
  Meter,
  ScatterChart,
  SmallMultiples,
  TargetBar,
  Treemap,
  WaterfallChart,
} from "@vera-ui/react";
import type { ReactElement } from "react";
import {
  attendance,
  branches,
  branchSales,
  energy,
  fridge,
  MONEY,
  PERCENT,
  payroll,
  SHORT,
  scores,
  sixBranches,
  sources,
  spending,
  students,
} from "@/demos/business";
import { type Answer, WhichOne } from "./which-one";

const HEIGHT = 200;
const small = spending.slice(0, 4).map((row) => ({ label: row.department, value: row.spent }));

const ANSWERS: Answer[] = [
  {
    label: "How Much Is It?",
    question: "Is there something to hold it against?",
    answers: [
      {
        label: "No",
        result: {
          name: "Key Figure",
          href: "/components/key-figure",
          why: "One number, large, with how it moved. No chart needed.",
          part: (
            <KeyFigure
              label="Unpaid Invoices"
              value={92_800}
              type="currency"
              trend={{ change: -0.12, goodWhen: "down", comparison: "on last month" }}
            />
          ),
        },
      },
      {
        label: "A Target or a Budget",
        result: {
          name: "Target Bar",
          href: "/components/target-bar",
          why: "It says how far away the target is, so nobody has to subtract.",
          part: (
            <TargetBar
              label="Travel Budget"
              value={29_500}
              target={40_000}
              goal="limit"
              format={SHORT}
              className="w-full"
            />
          ),
        },
      },
      {
        label: "How Much Fits",
        result: {
          name: "Meter",
          href: "/components/meter",
          why: "For things with a known end: a disk, a bay, a year of leave.",
          part: (
            <Meter
              label="Loading Bays in Use"
              value={9}
              max={12}
              chips={12}
              valueText="9 of 12"
              className="w-full"
            />
          ),
        },
      },
    ],
  },
  {
    label: "How Did It Move?",
    question: "How many lines would there be?",
    answers: [
      {
        label: "One to Four",
        result: {
          name: "Line Chart",
          href: "/components/line-chart",
          why: "The slope is the message.",
          part: (
            <LineChart
              label="Attendance by Branch"
              data={attendance}
              x="month"
              series={branches}
              format={PERCENT}
              height={HEIGHT}
            />
          ),
        },
      },
      {
        label: "Five or More",
        result: {
          name: "Small Multiples",
          href: "/components/small-multiples",
          why: "A small chart for each. Six lines in one chart are a tangle.",
          part: <SmallMultiples data={branchSales} x="month" series={sixBranches} height={48} />,
        },
      },
      {
        label: "They Add Up to a Total",
        result: {
          name: "Area Chart",
          href: "/components/area-chart",
          why: "The top edge is the total, and the layers are its parts.",
          part: (
            <AreaChart
              label="Energy by Source"
              data={energy}
              x="month"
              series={sources}
              height={HEIGHT}
            />
          ),
        },
      },
      {
        label: "Is This Still Normal?",
        result: {
          name: "Control Chart",
          href: "/components/control-chart",
          why: "It tells a real change from the usual ups and downs.",
          part: (
            <ControlChart
              label="Cold Store"
              data={fridge}
              x="at"
              value="degrees"
              name="Temperature"
              limits={{ low: 2, middle: 5, high: 8 }}
              height={HEIGHT}
            />
          ),
        },
      },
    ],
  },
  {
    label: "Which Is Biggest?",
    question: "What do people compare?",
    answers: [
      {
        label: "Months",
        result: {
          name: "Bar Chart",
          href: "/components/bar-chart",
          why: "Everybody can read the length of a bar.",
          part: (
            <BarChart
              label="Net Pay by Month"
              data={payroll}
              x="month"
              series={[{ key: "pay", name: "Net Pay" }]}
              format={MONEY}
              height={HEIGHT}
              unfinished
            />
          ),
        },
      },
      {
        label: "Names",
        result: {
          name: "Bar List",
          href: "/components/bar-list",
          why: "Sorted, with room for long names.",
          part: (
            <BarList
              label="Spending by Department"
              items={small}
              format={SHORT}
              className="w-full"
            />
          ),
        },
      },
      {
        label: "Before and After",
        result: {
          name: "Dot Plot",
          href: "/components/dot-plot",
          why: "The line between the two dots is the gap.",
          part: (
            <DotPlot
              label="Pass Rate"
              items={[
                { label: "Math", values: { before: 0.71, now: 0.83 } },
                { label: "Science", values: { before: 0.84, now: 0.88 } },
                { label: "History", values: { before: 0.9, now: 0.86 } },
              ]}
              series={[
                { key: "before", name: "2025" },
                { key: "now", name: "2026" },
              ]}
              format={{ type: "percent" }}
            />
          ),
        },
      },
      {
        label: "Over or Under a Middle",
        result: {
          name: "Diverging Bar",
          href: "/components/diverging-bar",
          why: "First which side, then how far.",
          part: (
            <DivergingBar
              label="Spending Against Budget"
              items={[
                { label: "Engineering", value: 62_000 },
                { label: "Operations", value: -31_000 },
                { label: "Marketing", value: -58_000 },
              ]}
              sides={["Under Budget", "Over Budget"]}
              goodWhen="below"
              format={SHORT}
            />
          ),
        },
      },
    ],
  },
  {
    label: "What Is It Made Of?",
    question: "How many parts are there?",
    answers: [
      {
        label: "Two to Five",
        result: {
          name: "Donut Chart",
          href: "/components/donut-chart",
          why: "Good for about half and about a quarter.",
          part: (
            <DonutChart
              label="Headcount by Contract"
              totalLabel="People"
              size={160}
              slices={[
                { label: "Permanent", value: 842 },
                { label: "Temporary", value: 214 },
                { label: "Casual", value: 126 },
              ]}
            />
          ),
        },
      },
      {
        label: "Many, Some Inside Others",
        result: {
          name: "Treemap",
          href: "/components/treemap",
          why: "Tiles that people can go into.",
          part: <Treemap label="Spending" items={small} format={SHORT} height={HEIGHT} />,
        },
      },
      {
        label: "Steps That Add and Take Away",
        result: {
          name: "Waterfall Chart",
          href: "/components/waterfall-chart",
          why: "It walks from the first number to the last one.",
          part: (
            <WaterfallChart
              label="From Gross to Net Pay"
              steps={[
                { label: "Gross", value: 3850, total: true },
                { label: "Tax", value: -783 },
                { label: "Pension", value: -193 },
                { label: "Net", total: true },
              ]}
              format={SHORT}
              height={HEIGHT}
            />
          ),
        },
      },
      {
        label: "Stages That Lose Some",
        result: {
          name: "Funnel Chart",
          href: "/components/funnel-chart",
          why: "It says what share went on after each stage.",
          part: (
            <FunnelChart
              label="Hiring"
              stages={[
                { label: "Applied", value: 1240 },
                { label: "Interviewed", value: 152 },
                { label: "Joined", value: 34 },
              ]}
            />
          ),
        },
      },
    ],
  },
  {
    label: "How Does It Spread?",
    question: "What do you have?",
    answers: [
      {
        label: "One Measure, Many Values",
        result: {
          name: "Histogram",
          href: "/components/histogram",
          why: "How many fall into each range.",
          part: (
            <Histogram
              label="Math Scores"
              values={scores}
              noun={["student", "students"]}
              height={HEIGHT}
            />
          ),
        },
      },
      {
        label: "Two Measures of the Same Things",
        result: {
          name: "Scatter Chart",
          href: "/components/scatter-chart",
          why: "Do they go together? And who doesn't fit?",
          part: (
            <ScatterChart
              label="Study Hours and Scores"
              data={students}
              x={{ key: "hours", name: "Study Hours" }}
              y={{ key: "score", name: "Mark" }}
              name="name"
              height={HEIGHT}
            />
          ),
        },
      },
    ],
  },
];

/** Leads from the question people ask to the chart that answers it. */
export function WhichChart(): ReactElement {
  return (
    <WhichOne
      question="What do people ask?"
      answers={ANSWERS}
      icon={<Icon icon={ArrowRight} />}
      wide
    />
  );
}
