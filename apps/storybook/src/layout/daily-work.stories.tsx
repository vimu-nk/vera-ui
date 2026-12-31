import { Bank, ChartBar, Check, Clock, Coins, Receipt, Users, X } from "@phosphor-icons/react";
import {
  AreaChart,
  BarChart,
  BarList,
  type BoardCard,
  type BoardItem,
  Button,
  DashboardBoard,
  type DashboardBoardProps,
  FormattedValue,
  ItemList,
  KeyValueList,
  Lozenge,
  Meter,
  Person,
  SetupChecklist,
  type SetupChecklistProps,
  type SetupTask,
  Trend,
  WorkQueue,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { payThisYear, spending, USD } from "../charts/data";
import { ahead } from "../data-display/data";
import { invoices, people } from "./data";
import { settled, wait } from "./settled";

const meta = preview.meta({
  title: "Layout/Dashboard and Queue",
  component: DashboardBoard,
  parameters: { layout: "padded" },
});

const Big = ({ children, note }: { children: ReactElement; note: ReactElement }) => (
  <div className="flex flex-col gap-1">
    <span className="type-metric-02 tabular-nums">{children}</span>
    <span className="type-helper-01 text-text-secondary">{note}</span>
  </div>
);

const cards: BoardCard[] = [
  {
    id: "cash",
    title: "Cash in the Bank",
    description: "All accounts together, this morning.",
    icon: Bank,
    sizes: ["small", "medium"],
    content: (
      <Big note={<Trend change={0.047} comparison="on last month" />}>
        <FormattedValue value={84_200_000} type="currency" compact />
      </Big>
    ),
  },
  {
    id: "late",
    title: "Late Invoices",
    description: "How many customers should have paid by now.",
    icon: Receipt,
    sizes: ["small", "medium"],
    content: (
      <Big note={<Trend change={-0.3} goodWhen="down" comparison="on last month" />}>
        <FormattedValue value={14} />
      </Big>
    ),
  },
  {
    id: "pay",
    title: "Net Pay by Month",
    description: "What went to employees this year.",
    icon: ChartBar,
    sizes: ["large", "medium", "wide"],
    content: (size) => (
      <BarChart
        label="Net Pay by Month"
        data={payThisYear}
        x="month"
        series={[{ key: "pay", name: "Net Pay" }]}
        format={USD}
        unfinished
        height={size === "large" ? 250 : 80}
      />
    ),
  },
  {
    id: "spending",
    title: "Spending by Department",
    description: "This month so far.",
    icon: Coins,
    sizes: ["tall", "large"],
    content: (
      <div className="flex flex-col gap-2">
        <span className="type-helper-01 text-text-secondary">December so far, in USD</span>
        <BarList
          label="Spending by Department"
          items={spending.map((row) => ({ label: row.department, value: row.spent }))}
          format={{ compact: true }}
        />
      </div>
    ),
  },
  {
    id: "invoices",
    title: "Invoices to Approve",
    description: "The newest ones first.",
    icon: Receipt,
    sizes: ["tall", "large"],
    content: (
      <ItemList
        className="-mx-3 -mb-2"
        label="Invoices to Approve"
        items={invoices.slice(0, 5).map((each) => ({
          id: each.id,
          title: each.customer,
          description: `Due ${each.due}`,
        }))}
      />
    ),
  },
  {
    id: "team",
    title: "At Work Today",
    description: "Who has checked in.",
    icon: Users,
    sizes: ["medium", "small"],
    content: (
      <div className="flex flex-col gap-2">
        <span className="type-metric-02 tabular-nums">78 of 86</span>
        <Meter value={78} max={86} label="At Work Today" hideLabel showValue={false} />
      </div>
    ),
  },
  {
    id: "year",
    title: "Pay Over the Year",
    icon: ChartBar,
    description: "The same figures as a line.",
    sizes: ["wide", "medium"],
    content: (
      <AreaChart
        label="Pay Over the Year"
        data={payThisYear}
        x="month"
        series={[{ key: "pay", name: "Net Pay" }]}
        format={USD}
        height={90}
      />
    ),
  },
];

const layout: BoardItem[] = [
  { id: "pay", size: "large" },
  { id: "cash", size: "small" },
  { id: "late", size: "small" },
  { id: "spending", size: "tall" },
  { id: "invoices", size: "tall" },
  { id: "team", size: "medium" },
];

const Board = (props: Partial<DashboardBoardProps>) => (
  <div className="mx-auto max-w-6xl">
    <DashboardBoard label="My Dashboard" cards={cards} defaultLayout={layout} {...props} />
  </div>
);

export const MyDashboard = meta.story({ name: "Dashboard Board", render: () => <Board /> });

/** Drag, pull a corner, or use the menu and the arrow keys. Reset puts it all back. */
export const Arranging = meta.story({
  name: "Dashboard Board, Arranging",
  render: () => <Board />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Arrange" }));
    const first = () =>
      within(screen.getByRole("list", { name: "My Dashboard" })).getAllByRole("article")[0];
    await expect(first()).toHaveAccessibleName("Net Pay by Month");
    const handle = () => screen.getByRole("button", { name: "Arrange Cash in the Bank" });
    handle().focus();
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(first()).toHaveAccessibleName("Cash in the Bank"));
    await expect(handle()).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Add Card" }));
    await userEvent.click(await screen.findByRole("button", { name: "Add Pay Over the Year" }));
    await expect(await screen.findByRole("article", { name: "Pay Over the Year" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(first()).toHaveAccessibleName("Net Pay by Month"));
    await expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(first()).toHaveAccessibleName("Cash in the Bank"));
    await settled();
  },
});

const setup: SetupTask[] = [
  {
    id: "company",
    title: "Add Your Company Details",
    description: "Your name and address on invoices and pay stubs.",
    done: true,
    action: { label: "Edit Details" },
  },
  {
    id: "employees",
    title: "Add Your First Employees",
    description: "Type them in one by one, or import them all from a spreadsheet.",
    done: false,
    time: "5 min",
    action: { label: "Import Employees" },
  },
  {
    id: "bank",
    title: "Connect Your Bank",
    description: "So salaries and bills are paid straight from Vera.",
    done: false,
    time: "3 min",
    action: { label: "Connect a Bank" },
  },
  {
    id: "logo",
    title: "Add a Logo",
    description: "It goes on everything you send.",
    done: false,
    optional: true,
    action: { label: "Upload a Logo" },
  },
];

function Setup(props: Partial<SetupChecklistProps>): ReactElement {
  const [tasks, setTasks] = useState(setup);
  return (
    <div className="flex justify-center">
      <SetupChecklist
        title="Set Up Lansdowne Traders"
        tasks={tasks.map((task) => ({
          ...task,
          action: task.action && {
            ...task.action,
            onClick: () =>
              setTasks((all) =>
                all.map((each) => (each.id === task.id ? { ...each, done: true } : each)),
              ),
          },
        }))}
        onFinish={() => {}}
        {...props}
      />
    </div>
  );
}

/** One thing to do at a time. When it is done, the next one opens by itself. */
export const FirstSteps = meta.story({
  name: "Setup Checklist",
  render: () => <Setup />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Import Employees" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /Connect Your Bank/ })).toHaveAttribute(
        "aria-expanded",
        "true",
      ),
    );
    await expect(screen.getByText(/of 3 done/)).toBeInTheDocument();
    await settled();
  },
});

/** Out of the way, and one press brings it back. */
export const FoldedAway = meta.story({
  name: "Setup Checklist, Folded",
  render: () => <Setup storageKey={undefined} />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Fold Away" }));
    await expect(screen.getByText(/Next: Add Your First Employees/)).toBeVisible();
    await settled();
  },
});

interface Leave {
  id: string;
  person: { name: string; image?: string };
  kind: string;
  from: string;
  to: string;
  days: number;
  left: number;
  reason: string;
  away?: string;
}
const requests: Leave[] = [
  {
    id: "l1",
    person: people.nicole,
    kind: "Vacation",
    from: "January 4, 2027",
    to: "January 8, 2027",
    days: 5,
    left: 11,
    reason: "A family trip to Portland.",
  },
  {
    id: "l2",
    person: people.roger,
    kind: "Vacation",
    from: "January 6, 2027",
    to: "January 7, 2027",
    days: 2,
    left: 3,
    reason: "Moving house.",
    away: "Nicole Parker is away on both days.",
  },
  {
    id: "l3",
    person: people.diana,
    kind: "Study Leave",
    from: "January 18, 2027",
    to: "January 18, 2027",
    days: 1,
    left: 4,
    reason: "The last paper of the CIMA exam.",
  },
];

function Requests({
  start = requests,
  answersAfter = 200,
}: {
  start?: Leave[];
  /** How long the server needs to say no, in milliseconds. */
  answersAfter?: number;
}): ReactElement {
  return (
    <div className="mx-auto max-w-2xl">
      <WorkQueue
        label="Leave Requests"
        items={start}
        itemId={(item) => item.id}
        itemTitle={(item) => `${item.person.name}, ${item.kind}`}
        actions={[
          {
            id: "approve",
            label: "Approve",
            done: "Approved",
            icon: Check,
            kind: "main",
            shortcut: "a",
            onRun: () => wait(200),
          },
          {
            id: "decline",
            label: "Decline",
            done: "Declined",
            icon: X,
            kind: "danger",
            shortcut: "d",
            onRun: async () => {
              await wait(answersAfter);
              throw new Error("Your connection dropped, so this was not declined.");
            },
          },
        ]}
        people={[
          { id: "roger", ...people.roger },
          { id: "diana", ...people.diana },
        ]}
        onPassOn={() => wait(200)}
        snooze={[
          { id: "later", label: "Later Today", until: ahead(0, 3) },
          { id: "tomorrow", label: "Tomorrow Morning", until: ahead(1) },
          { id: "week", label: "Next Week", until: ahead(7) },
        ]}
        onSnooze={() => wait(200)}
        onUndo={() => wait(200)}
        finished={<Button>Back to Dashboard</Button>}
      >
        {(item) => (
          <>
            <Person
              name={item.person.name}
              image={item.person.image}
              description={`${item.left} days left this year`}
            />
            <KeyValueList
              columns={3}
              items={[
                { label: "From", value: item.from },
                { label: "To", value: item.to },
                { label: "Working Days", value: String(item.days) },
                { label: "Reason", value: item.reason, wide: true },
              ]}
            />
            {item.away && (
              <div>
                <Lozenge tone="warning" icon={Clock}>
                  {item.away}
                </Lozenge>
              </div>
            )}
          </>
        )}
      </WorkQueue>
    </div>
  );
}

/** The status stands beside the name, and the next one slides in. In the queue, A approves. */
export const OneByOne = meta.story({
  name: "Work Queue",
  render: () => <Requests />,
  play: async () => {
    // The second press comes before anybody has seen the next one, so it decides nothing.
    await userEvent.dblClick(screen.getByRole("button", { name: /Approve/ }));
    await expect(screen.getByText("Approved")).toBeInTheDocument();
    const title = await screen.findByRole("heading", { name: /Roger Bennett/ });
    await expect(title).toHaveFocus();
    await wait(700);
    await expect(screen.getByRole("heading", { name: /Roger Bennett/ })).toBeInTheDocument();
    // The server says no while the status is still shown, so it stays and says why.
    await userEvent.click(screen.getByRole("button", { name: /Decline/ }));
    await expect(await screen.findByRole("alert")).toHaveTextContent("connection dropped");
    await expect(screen.getByRole("heading", { name: /Roger Bennett/ })).toBeInTheDocument();
    await settled();
  },
});

/** The server says no when the next one is open already, so the first one comes back. */
export const ComesBack = meta.story({
  name: "Work Queue, Not Saved",
  render: () => <Requests answersAfter={1200} />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: /Decline/ }));
    await screen.findByRole("heading", { name: /Roger Bennett/ });
    await expect(await screen.findByRole("alert", {}, { timeout: 3000 })).toHaveTextContent(
      "connection dropped",
    );
    await expect(screen.getByRole("heading", { name: /Nicole Parker/ })).toHaveFocus();
    await settled();
  },
});

export const QueueDone = meta.story({
  name: "Work Queue, All Done",
  render: () => <Requests start={requests.slice(0, 2)} />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: /Approve/ }));
    await screen.findByRole("heading", { name: /Roger Bennett/ });
    // The keyboard is in the queue now, so one key is enough.
    await userEvent.keyboard("a");
    await expect(await screen.findByRole("heading", { name: "All Done" })).toBeInTheDocument();
    await expect(screen.getByText(/You went through 2/)).toBeInTheDocument();
    await settled();
  },
});
