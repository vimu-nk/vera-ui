import {
  Anchor,
  CalendarCheck,
  ChatCircle,
  ClockCounterClockwise,
  Info,
  Lifebuoy,
  Receipt,
  Truck,
} from "@phosphor-icons/react";
import {
  ActivityFeed,
  CommentComposer,
  type CommentData,
  Comment as CommentItem,
  KeyValueList,
  type LozengeProps,
  type NotificationItem,
  Prose,
  type SidePanelItem,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { ago, faces } from "../data-display/data";

/** For screenshots and tests: everything is told from this moment. */
export const people = {
  nicole: { name: "Nicole Parker", image: faces.nicole },
  roger: { name: "Roger Bennett", image: faces.roger },
  diana: { name: "Diana Foster", image: faces.diana },
};

export interface Invoice {
  id: string;
  customer: string;
  customerId: string;
  amount: string;
  due: string;
  status: string;
  tone: LozengeProps["tone"];
  lines: [string, string, string][];
}

const lines: Invoice["lines"] = [
  ["Office Chair", "12", "$1,860"],
  ["Standing Desk", "4", "$2,280"],
  ["Delivery to New York", "1", "$125"],
  ["Assembly", "16", "$240"],
];

const invoice = (
  number: number,
  customer: string,
  customerId: string,
  amount: string,
  due: string,
  status: string,
  tone: LozengeProps["tone"],
): Invoice => ({
  id: String(number),
  customer,
  customerId,
  amount,
  due,
  status,
  tone,
  lines,
});

export const invoices: Invoice[] = [
  invoice(2087, "Lansdowne Traders", "lansdowne", "$4,505", "Dec 27, 2026", "Waiting", "warning"),
  invoice(2086, "Hill Country Foods", "hill", "$820", "Dec 24, 2026", "Approved", "info"),
  invoice(2085, "Southern Motors", "southern", "$12,400", "Dec 20, 2026", "Overdue", "danger"),
  invoice(2084, "Dover Paper Mills", "paper", "$964", "Dec 18, 2026", "Paid", "success"),
  invoice(2083, "Lansdowne Traders", "lansdowne", "$387.50", "Dec 15, 2026", "Paid", "success"),
  invoice(2082, "Baltimore Print House", "baltimore", "$549", "Dec 14, 2026", "Paid", "success"),
  invoice(2081, "Albany Textiles", "albany", "$3,120", "Dec 11, 2026", "Paid", "success"),
  invoice(2080, "Hill Country Foods", "hill", "$772.50", "Dec 10, 2026", "Paid", "success"),
  invoice(2079, "Yonkers Seafood", "yonkers", "$2,056", "Dec 8, 2026", "Paid", "success"),
  invoice(2078, "Atlantic City Spices", "atlantic", "$643", "Dec 7, 2026", "Paid", "success"),
  invoice(2077, "Southern Motors", "southern", "$8,900", "Dec 4, 2026", "Paid", "success"),
  invoice(2076, "Northfield Farms", "portland", "$1,438", "Dec 2, 2026", "Paid", "success"),
  invoice(2075, "Lansdowne Traders", "lansdowne", "$279", "Dec 1, 2026", "Paid", "success"),
  invoice(2074, "Hartford Timber", "hartford", "$4,180", "Nov 30, 2026", "Paid", "success"),
];

const leave = { id: "leave", label: "Leave Requests" };
const billing = { id: "billing", label: "Invoice Updates" };
const fleet = { id: "fleet", label: "Vehicle Alerts" };
const inv2087 = { id: "inv2087", label: "Invoice 2087" };

export const notifications: NotificationItem[] = [
  {
    id: "n1",
    title: "Roger Bennett asked for 3 days of leave",
    description: "Monday 28 to Wednesday, December 30. Family event.",
    date: ago(0, 0, 6),
    unread: true,
    kind: leave,
    actor: people.roger,
    href: "leave",
    actions: [
      { label: "Approve", primary: true, onClick: () => {} },
      { label: "Decline", onClick: () => {} },
    ],
  },
  {
    id: "n2",
    title: "Invoice 2087 is waiting for your approval",
    date: ago(0, 0, 24),
    unread: true,
    kind: billing,
    record: inv2087,
    icon: Receipt,
    href: "invoices/2087",
  },
  {
    id: "n3",
    title: "Vehicle GFH-4070 is due for service",
    description: "It passes 60,000 km this week.",
    date: ago(0, 2),
    unread: true,
    kind: fleet,
    record: { id: "4471", label: "GFH-4070" },
    icon: Truck,
    tone: "warning",
    href: "vehicles",
  },
  {
    id: "n4",
    title: "Diana Foster changed the due date of Invoice 2087",
    date: ago(1, 1),
    kind: billing,
    record: inv2087,
    actor: people.diana,
    href: "invoices/2087",
  },
  {
    id: "n5",
    title: "Vera Horizon arrives a day early",
    description: "Voyage 612W is now expected on December 26 at 6:00 AM.",
    date: ago(1, 4),
    kind: { id: "voyages", label: "Voyage Changes" },
    icon: Anchor,
    href: "home",
  },
  {
    id: "n6",
    title: "Nicole Parker commented on Invoice 2087",
    description: "Can we split the delivery over two weeks?",
    date: ago(1, 6),
    kind: billing,
    record: inv2087,
    actor: people.nicole,
    href: "invoices/2087",
  },
  {
    id: "n7",
    title: "November payroll is finished",
    description: "86 people were paid.",
    date: ago(3, 2),
    kind: { id: "payroll", label: "Payroll" },
    icon: CalendarCheck,
    tone: "success",
    href: "payroll",
  },
];

/** Notifications that react: read, act, mute. */
export function useNotifications(start: readonly NotificationItem[] = notifications) {
  const [items, setItems] = useState(start);
  const finish = (id: string, outcome: string) =>
    new Promise<void>((done) => {
      setTimeout(() => {
        setItems((list) =>
          list.map((item) => (item.id === id ? { ...item, outcome, unread: false } : item)),
        );
        done();
      }, 500);
    });
  return {
    items: items.map((item) =>
      item.actions
        ? {
            ...item,
            actions: item.actions.map((action) => ({
              ...action,
              onClick: () => finish(item.id, action.label === "Approve" ? "Approved" : "Declined"),
            })),
          }
        : item,
    ),
    onReadChange: (ids: string[], read: boolean) =>
      setItems((list) =>
        list.map((item) => (ids.includes(item.id) ? { ...item, unread: !read } : item)),
      ),
    onMute: (kind: { id: string }) =>
      setItems((list) => list.filter((item) => item.kind?.id !== kind.id)),
  };
}

const talk: CommentData[] = [
  {
    id: "c1",
    author: people.nicole,
    date: ago(1, 6),
    text: "Can we split the delivery over two weeks?",
  },
  {
    id: "c2",
    author: people.diana,
    date: ago(1, 1),
    text: "Yes. I moved the due date to December 27, so both deliveries are in before it.",
  },
];

function Talk({ list }: { list: readonly CommentData[] }): ReactElement {
  return (
    <div className="flex flex-col gap-4">
      {list.map((comment) => (
        <CommentItem key={comment.id} comment={comment} size="sm" />
      ))}
    </div>
  );
}

/** The four panels most business apps need. */
export function usePanels(): SidePanelItem[] {
  const [list, setList] = useState(talk);
  return [
    {
      id: "details",
      label: "Details",
      icon: Info,
      content: (
        <KeyValueList
          items={[
            { label: "Customer", value: "Lansdowne Traders" },
            { label: "Account Owner", value: "Nicole Parker" },
            { label: "Payment Terms", value: "14 days" },
            { label: "Tax Number", value: "134 552 871", copy: "134552871" },
            { label: "Billing Address", value: "42 Baltimore Road, New York" },
          ]}
        />
      ),
    },
    {
      id: "comments",
      label: "Comments",
      icon: ChatCircle,
      count: 2,
      countLabel: "new comments",
      content: <Talk list={list} />,
      footer: (
        <CommentComposer
          onSubmit={(text) =>
            setList((all) => [
              ...all,
              { id: `c${all.length + 1}`, author: people.roger, date: Date.now(), text },
            ])
          }
        />
      ),
    },
    {
      id: "history",
      label: "History",
      icon: ClockCounterClockwise,
      content: (
        <ActivityFeed
          label="Invoice 2087 History"
          automaticSwitch={false}
          items={[
            { id: "h1", actor: people.diana, action: "changed the due date", date: ago(1, 1) },
            { id: "h2", actor: people.nicole, action: "added a comment", date: ago(1, 6) },
            { id: "h3", actor: people.diana, action: "created this invoice", date: ago(4) },
          ]}
        />
      ),
    },
    {
      id: "help",
      label: "Help",
      icon: Lifebuoy,
      content: (
        <Prose>
          <h3>Approving an Invoice</h3>
          <p>
            Check the customer, the total and the due date. When you approve it, we email it to the
            customer and it shows up under Waiting for Payment.
          </p>
          <h3>If Something Is Wrong</h3>
          <p>Send it back with a comment. The person who made it gets a notification.</p>
        </Prose>
      ),
    },
  ];
}
