import {
  Anchor,
  ArrowRight,
  FileText,
  type Icon as PhosphorIcon,
  Receipt,
  ShoppingCart,
} from "@phosphor-icons/react";
import {
  Avatar,
  Button,
  Container,
  EmptyState,
  Icon,
  ItemList,
  Lozenge,
  type LozengeProps,
  Page,
  PageHeader,
  RelativeTime,
  SearchHighlight,
  SearchInput,
  SegmentedControl,
  SelectPanel,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { ago, faces } from "../data-display/data";
import type { PageArgs } from "./frame";

interface Found {
  id: string;
  kind: string;
  title: string;
  note: string;
  /** How many days ago it changed. */
  days: number;
  href: string;
  image?: string;
  status?: [string, LozengeProps["tone"]];
}

const KINDS: { id: string; label: string; one: string; icon?: PhosphorIcon }[] = [
  { id: "invoices", label: "Invoices", one: "invoice", icon: Receipt },
  { id: "people", label: "People", one: "person" },
  { id: "orders", label: "Purchase Orders", one: "purchase order", icon: ShoppingCart },
  { id: "voyages", label: "Voyages", one: "voyage", icon: Anchor },
  { id: "files", label: "Files", one: "file", icon: FileText },
];

const invoice = (
  id: number,
  customer: string,
  amount: string,
  days: number,
  status: Found["status"],
): Found => ({
  id: `INV-${id}`,
  kind: "invoices",
  title: `INV-${id}`,
  note: `${customer}, ${amount}`,
  days,
  href: `invoices/INV-${id}`,
  status,
});
const THINGS: Found[] = [
  invoice(2041, "Lansdowne Traders", "$4,505", 1, ["Waiting", "warning"]),
  invoice(2048, "Lansdowne Traders", "$387.50", 8, ["Paid", "success"]),
  invoice(2055, "Lansdowne Traders", "$279", 22, ["Paid", "success"]),
  invoice(2062, "Lansdowne Traders", "$2,120", 46, ["Paid", "success"]),
  invoice(2045, "Southern Motors", "$12,400", 3, ["Overdue", "danger"]),
  {
    id: "p1",
    kind: "people",
    title: "Diana Foster",
    note: "Senior Accountant, Lansdowne Traders",
    days: 0,
    href: "employees/diana",
    image: faces.diana,
  },
  {
    id: "p2",
    kind: "people",
    title: "Roger Bennett",
    note: "Operations Manager, Lansdowne Traders",
    days: 5,
    href: "employees/diana",
    image: faces.roger,
  },
  {
    id: "p3",
    kind: "people",
    title: "Isabel Shaw",
    note: "Buyer, Hill Country Foods",
    days: 40,
    href: "employees/diana",
  },
  {
    id: "o1",
    kind: "orders",
    title: "PO-1182",
    note: "Office chairs for the Lansdowne Traders branch in Albany",
    days: 0,
    href: "orders",
    status: ["Waiting for You", "warning"],
  },
  {
    id: "o2",
    kind: "orders",
    title: "PO-1174",
    note: "Printer paper from Dover Paper Mills",
    days: 12,
    href: "orders",
    status: ["Delivered", "success"],
  },
  {
    id: "v1",
    kind: "voyages",
    title: "Vera Horizon 612W",
    note: "Seattle to New York, 41 bookings for Lansdowne Traders",
    days: 0,
    href: "voyages",
    status: ["Late", "danger"],
  },
  {
    id: "f1",
    kind: "files",
    title: "Lansdowne Traders Contract 2027.pdf",
    note: "In Contracts, 284 kB",
    days: 2,
    href: "employees/diana/documents",
  },
  {
    id: "f2",
    kind: "files",
    title: "Price List December.xlsx",
    note: "In Sales, 96 kB",
    days: 19,
    href: "employees/diana/documents",
  },
];
const TIMES = [
  { value: "7", label: "Last 7 Days" },
  { value: "30", label: "Last 30 Days" },
];
/** How many of a kind are shown before people ask for the rest. */
const FEW = 3;

/** Every kind of thing in one place: the best few of each, then all of the one you want. */
export function SearchPage({ go }: PageArgs): ReactElement {
  const [query, setQuery] = useState("lansdowne");
  const [kind, setKind] = useState("all");
  const [since, setSince] = useState<string[]>([]);
  const words = query.trim().toLowerCase();
  const within = Number(since[0] ?? Number.POSITIVE_INFINITY);
  const matches = words
    ? THINGS.filter(
        (each) => each.days <= within && `${each.title} ${each.note}`.toLowerCase().includes(words),
      )
    : [];
  const groups = KINDS.map((each) => ({
    ...each,
    found: matches.filter((match) => match.kind === each.id),
  }));
  // A kind with nothing in it any more must not hide what the other kinds have.
  const shown = groups.some((each) => each.id === kind && each.found.length > 0) ? kind : "all";

  return (
    <Page header={<PageHeader title="Search" />} width="form">
      <div className="flex flex-col gap-3">
        <SearchInput
          size="lg"
          aria-label="Search Everything"
          placeholder="Invoices, people, voyages, files"
          value={query}
          onValueChange={setQuery}
        />
        {matches.length > 0 || since.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              aria-label="Kind"
              value={shown}
              onValueChange={setKind}
              className="max-w-full overflow-x-auto"
              options={[
                { value: "all", label: "All", count: matches.length },
                ...groups
                  .filter((each) => each.found.length > 0)
                  .map((each) => ({ value: each.id, label: each.label, count: each.found.length })),
              ]}
            />
            <SelectPanel
              label="Changed"
              items={TIMES}
              value={since}
              onValueChange={setSince}
              variant="secondary"
            />
          </div>
        ) : null}
      </div>
      {matches.length === 0 ? (
        <EmptyState
          kind="no-results"
          title={words ? `Nothing Found for "${query.trim()}"` : "What Are You Looking For?"}
          actions={
            since.length > 0 ? (
              <Button variant="secondary" onClick={() => setSince([])}>
                Look at Any Time
              </Button>
            ) : undefined
          }
        >
          {words
            ? "Check the spelling, or try a number, such as INV-2041."
            : "Type a name, a number or a few words."}
        </EmptyState>
      ) : (
        groups
          .filter((each) => each.found.length > 0 && (shown === "all" || shown === each.id))
          .map(({ id, label, found, icon }) => {
            const list = shown === "all" ? found.slice(0, FEW) : found;
            return (
              <Container
                key={id}
                title={label}
                count={found.length}
                padding="none"
                actions={
                  list.length < found.length && (
                    <Button
                      variant="ghost"
                      size="sm"
                      endIcon={<Icon icon={ArrowRight} />}
                      onClick={() => setKind(id)}
                    >
                      Show All {found.length}
                    </Button>
                  )
                }
              >
                <ItemList
                  label={label}
                  onItemPress={(pressed) => {
                    const thing = found.find((each) => each.id === pressed);
                    if (thing) go(thing.href);
                  }}
                  items={list.map((each) => ({
                    id: each.id,
                    title: <SearchHighlight text={each.title} query={words} />,
                    description: <SearchHighlight text={each.note} query={words} />,
                    icon,
                    start:
                      each.kind === "people" ? (
                        <Avatar name={each.title} image={each.image} decorative />
                      ) : undefined,
                    end: (
                      <span className="flex items-center gap-3 type-helper-01 text-text-secondary">
                        <span className="max-md:hidden">
                          <RelativeTime date={ago(each.days, 1)} interactive={false} />
                        </span>
                        {each.status && <Lozenge tone={each.status[1]}>{each.status[0]}</Lozenge>}
                      </span>
                    ),
                  }))}
                />
              </Container>
            );
          })
      )}
    </Page>
  );
}
