import type { ColumnOption, DataTableColumn } from "@vera-ui/react";

/** The same invoices in every example, so a reader has to get to know them only once. */
export interface Invoice {
  id: string;
  customer: string;
  city: string;
  status: "draft" | "sent" | "overdue" | "paid";
  amount: number;
  due: string;
  owner: string | null;
  tags: string[];
  note: string;
}

const CUSTOMERS = [
  ["Lansdowne Traders", "New York"],
  ["Blue Harbor Hotels", "Atlantic City"],
  ["Albany Medical Supplies", "Albany"],
  ["Beckett Motors", "Yonkers"],
  ["Northline Construction", "Portland"],
  ["Coral Reef Dive Center", "Miami"],
  ["Orchid Print House", "Raleigh"],
  ["Silver Line Logistics", "Boston"],
] as const;
const STATUS = ["sent", "overdue", "paid", "draft", "paid", "sent", "overdue"] as const;
const OWNERS = ["Nicole Parker", "Tom Beckett", "Grace Oakley", null, "Arthur Reed"];
const TAGS = [["Export"], [], ["Retainer", "Priority"], ["First Order"], [], ["Priority"]];

export const invoices: Invoice[] = Array.from({ length: 42 }, (_, i) => {
  const [customer, city] = CUSTOMERS[(i * 5 + (i % 3)) % CUSTOMERS.length] ?? ["", ""];
  const status = STATUS[i % STATUS.length] ?? "sent";
  const day = status === "overdue" ? 2 + (i % 14) : status === "paid" ? 1 + (i % 9) : 24 + (i % 7);
  return {
    id: `INV-${2041 + i}`,
    customer,
    city,
    status,
    amount: ((i * 1373) % 4800) + 120 + (i % 4) * 0.5,
    due: `2026-12-${String(day).padStart(2, "0")}`,
    owner: OWNERS[i % OWNERS.length] ?? null,
    tags: TAGS[i % TAGS.length] ?? [],
    note: i % 4 === 1 ? "Asked for an order number before paying." : "",
  };
});

export const statuses: ColumnOption[] = [
  { value: "draft", label: "Draft", tone: "neutral" },
  { value: "sent", label: "Sent", tone: "info" },
  { value: "overdue", label: "Overdue", tone: "danger" },
  { value: "paid", label: "Paid", tone: "success" },
];

export const columns: DataTableColumn<Invoice>[] = [
  { id: "id", header: "Invoice" },
  { id: "customer", header: "Customer", phone: "detail" },
  { id: "status", header: "Status", type: "status", options: statuses },
  { id: "amount", header: "Amount", type: "money", summary: "sum" },
  { id: "due", header: "Due Date", type: "date", phone: "detail" },
];
