import { DownloadSimple, Plus } from "@phosphor-icons/react";
import {
  AgingBar,
  Avatar,
  BarChart,
  ChartFrame,
  Container,
  Freshness,
  GridItem,
  ItemList,
  KeyFigure,
  KeyFigureRow,
  LayoutGrid,
  LiveValue,
  Page,
  PageHeader,
  PeriodPicker,
  type PeriodPreset,
  PriorityIndicator,
  ProportionBar,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { USD } from "../charts/data";
import { ago, faces, NOW } from "../data-display/data";
import type { PageArgs } from "./frame";

const FIGURES = {
  "this-month": { in: 48.2, out: 31.6, invoices: 112, days: 17, change: [0.08, -0.03, 0.06, -0.1] },
  "last-month": { in: 44.6, out: 32.5, invoices: 106, days: 19, change: [-0.02, 0.04, 0.01, 0.05] },
  "this-year": {
    in: 512.4,
    out: 371.9,
    invoices: 1284,
    days: 18,
    change: [0.12, 0.07, 0.15, -0.05],
  },
} as const;
type Known = keyof typeof FIGURES;
const isKnown = (preset: PeriodPreset | undefined): preset is Known =>
  preset !== undefined && preset in FIGURES;

const flow = [
  [38, 29],
  [41, 30],
  [39, 33],
  [44, 31],
  [42, 34],
  [47, 32],
  [45, 30],
  [43, 35],
  [46, 33],
  [49, 34],
  [44.6, 32.5],
  [48.2, 31.6],
].map(([into, out], i) => ({
  month: `2026-${String(i + 1).padStart(2, "0")}`,
  in: (into as number) * 1_000_000,
  out: (out as number) * 1_000_000,
}));

const attention = [
  {
    id: "invoices/INV-2045",
    title: "3 invoices are more than 60 days late",
    note: "$1,240,000 from Southern Motors and two others",
    priority: "critical",
  },
  {
    id: "voyages",
    title: "Vera Horizon leaves 14 hours late",
    note: "212 containers miss their train in Savannah",
    priority: "high",
  },
  {
    id: "orders",
    title: "A purchase order is waiting for you",
    note: "Office chairs for Albany, $5,010.20",
    priority: "medium",
  },
  {
    id: "employees/diana",
    title: "Diana's contract ends in 3 weeks",
    note: "Renew it, or let them know by January 1",
    priority: "medium",
  },
  {
    id: "settings/members",
    title: "Kevin Mason has not joined yet",
    note: "Invited 6 days ago",
    priority: "low",
  },
] as const;

const away = [
  { name: "Roger Bennett", image: faces.roger, note: "Vacation until December 30" },
  { name: "Isabel Shaw", note: "Sick today" },
  { name: "Kevin Mason", note: "At the Albany branch" },
];

/** What happened, what needs people today, and where to go next. The period changes every figure. */
export function DashboardPage({ go }: PageArgs): ReactElement {
  const [period, setPeriod] = useState<Known>("this-month");
  const now = FIGURES[period];
  const hour = new Date(NOW).getHours();
  const compared = period === "this-year" ? "on last year" : "on the month before";
  const money = { ...USD, compact: true } as const;
  return (
    <Page
      header={
        <PageHeader
          title={`Good ${hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening"}, Nicole`}
          description="Five things need you today."
          action={{ id: "new", label: "New Order", icon: Plus, onClick: () => go("orders") }}
          actions={[{ id: "export", label: "Export", icon: DownloadSimple }]}
        />
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <PeriodPicker
          value={period}
          presets={["this-month", "last-month", "this-year"]}
          custom={false}
          compare={false}
          onValueChange={({ preset }) => isKnown(preset) && setPeriod(preset)}
        />
        <Freshness updatedAt={ago(0, 0, 2)} />
      </div>
      <KeyFigureRow label="Key Figures">
        <KeyFigure
          label="Money In"
          value={now.in * 1_000_000}
          {...money}
          trend={{ change: now.change[0], comparison: compared }}
        />
        <KeyFigure
          label="Money Out"
          value={now.out * 1_000_000}
          {...money}
          trend={{ change: now.change[1], comparison: compared, goodWhen: "down" }}
        />
        <KeyFigure
          label="Invoices Sent"
          value={now.invoices}
          trend={{ change: now.change[2], comparison: compared }}
        />
        <KeyFigure
          label="Days Until Paid"
          value={now.days}
          trend={{ change: now.change[3], comparison: compared, goodWhen: "down" }}
        />
      </KeyFigureRow>
      <LayoutGrid>
        <GridItem span="two-thirds">
          <ChartFrame title="Money In and Out">
            <BarChart
              label="Money In and Out"
              data={flow}
              x="month"
              series={[
                { key: "in", name: "Money In" },
                { key: "out", name: "Money Out" },
              ]}
              format={USD}
              height={206}
              unfinished
            />
          </ChartFrame>
        </GridItem>
        <GridItem span="third">
          <Container title="Needs You Today" count={attention.length} padding="none">
            <ItemList
              label="Needs You Today"
              onItemPress={go}
              items={attention.map(({ id, title, note, priority }) => ({
                id,
                title,
                description: note,
                start: <PriorityIndicator priority={priority} showLabel={false} />,
              }))}
            />
          </Container>
        </GridItem>
        <GridItem span="two-thirds">
          <Container
            title="Money People Still Owe Us"
            description={
              <>
                <LiveValue value={21_840_000} {...USD} /> in 74 invoices
              </>
            }
          >
            <AgingBar
              label="Unpaid Invoices by Age"
              hideLabel
              format={money}
              steps={[
                { label: "Not Due", value: 11_200_000, count: 41 },
                { label: "1 to 30 Days", value: 6_100_000, count: 19 },
                { label: "31 to 60 Days", value: 3_300_000, count: 11 },
                { label: "Over 60 Days", value: 1_240_000, count: 3 },
              ]}
              onSelect={() => go("invoices")}
            />
          </Container>
        </GridItem>
        <GridItem span="third">
          <Container title="At Work Today">
            <div className="flex flex-col gap-4">
              <ProportionBar
                label="86 Employees"
                hideLabel
                parts={[
                  { label: "At Work", value: 78 },
                  { label: "On Leave", value: 5 },
                  { label: "Sick", value: 3 },
                ]}
              />
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {away.map(({ name, image, note }) => (
                  <li key={name} className="flex items-center gap-2.5 type-body-compact-01">
                    <Avatar name={name} image={image} size="sm" decorative />
                    <span className="min-w-0 truncate">{name}</span>
                    <span className="ms-auto min-w-0 truncate type-helper-01 text-text-secondary">
                      {note}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </GridItem>
      </LayoutGrid>
    </Page>
  );
}
