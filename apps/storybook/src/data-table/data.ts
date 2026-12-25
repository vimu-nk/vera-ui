import type { ColumnOption, DataTableColumn } from "@vera-ui/react";
import { ago, faces, NOW } from "../data-display/data";

/** The same numbers on every run, so stories and tests never surprise anyone. */
function dice(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}
const day = (offset: number) => {
  const date = new Date(NOW + offset * 86_400_000);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

/* Invoices. */
export interface Invoice {
  id: string;
  customer: string;
  city: string;
  status: "draft" | "sent" | "overdue" | "paid";
  amount: number;
  due: string;
  owner: string | null;
  sentAt: string | null;
  tags: string[];
  note: string;
}

const CUSTOMERS: [name: string, city: string][] = [
  ["Lansdowne Tea Traders", "New York"],
  ["Blue Harbor Hotels", "Baltimore"],
  ["Albany Medical Supplies", "Albany"],
  ["Parker & Sons Motors", "Yonkers"],
  ["Northline Construction", "Portland"],
  ["Coral Reef Dive Center", "Buffalo"],
  ["Green Mountain Dairies", "Burlington"],
  ["Metro Office Interiors", "New York"],
  ["Sunrise International School", "Hartford"],
  ["Café Señora", "Baltimore"],
  ["Orchid Print House", "Atlantic City"],
  ["Silver Line Logistics", "New York"],
];
const OWNERS = ["Nicole Parker", "Roger Bennett", "Diana Foster", "Isabel Shaw", null];
const TAGS = ["Priority", "Export", "Retainer", "First Order", "Disputed"];
const NOTES = [
  "",
  "Asked for a purchase order number before paying.",
  "Split into two payments, agreed by phone.",
  "Send a copy to the head office.",
];

export function makeInvoices(count: number): Invoice[] {
  const roll = dice(7);
  return Array.from({ length: count }, (_, i) => {
    const [customer, city] = CUSTOMERS[Math.floor(roll() * CUSTOMERS.length)] ?? ["", ""];
    const chance = roll();
    const status =
      chance < 0.15 ? "draft" : chance < 0.45 ? "sent" : chance < 0.65 ? "overdue" : "paid";
    const due = Math.floor(roll() * 60);
    return {
      id: `INV-${2041 + i}`,
      customer,
      city,
      status,
      amount: Math.round(roll() * 4_800 + 40) + (roll() < 0.4 ? 0.5 : 0),
      due: day(status === "overdue" ? -due - 1 : status === "paid" ? due - 50 : due),
      owner: OWNERS[Math.floor(roll() * OWNERS.length)] ?? null,
      sentAt:
        status === "draft"
          ? null
          : ago(Math.floor(roll() * 40), Math.floor(roll() * 23)).toISOString(),
      tags: TAGS.filter(() => roll() < 0.28),
      note: NOTES[Math.floor(roll() * NOTES.length)] ?? "",
    };
  });
}
export const invoices = makeInvoices(86);

export const invoiceStatus: ColumnOption[] = [
  { value: "draft", label: "Draft", tone: "neutral" },
  { value: "sent", label: "Sent", tone: "info" },
  { value: "overdue", label: "Overdue", tone: "danger" },
  { value: "paid", label: "Paid", tone: "success" },
];
const pictures: Record<string, string> = {
  "Nicole Parker": faces.nicole,
  "Roger Bennett": faces.roger,
  "Diana Foster": faces.diana,
};

export const invoiceColumns: DataTableColumn<Invoice>[] = [
  { id: "id", header: "Invoice" },
  { id: "customer", header: "Customer", phone: "detail" },
  { id: "status", header: "Status", type: "status", options: invoiceStatus },
  { id: "amount", header: "Amount", type: "money", summary: "sum" },
  { id: "due", header: "Due Date", type: "date", phone: "detail" },
  {
    id: "owner",
    header: "Owner",
    type: "person",
    image: (row) => (row.owner ? pictures[row.owner] : undefined),
  },
];

/** Everything an invoice has, for tables that scroll sideways. */
export const wideInvoiceColumns: DataTableColumn<Invoice>[] = [
  ...invoiceColumns,
  { id: "city", header: "City" },
  { id: "tags", header: "Tags", type: "tags" },
  { id: "sentAt", header: "Last Sent", type: "date", dateFormat: "relative" },
  { id: "note", header: "Note" },
];

/* Payroll. */
export interface PayLine {
  id: string;
  name: string;
  role: string;
  basic: number;
  overtime: number;
  deductions: number;
  net: number;
  account: string;
  approved: boolean;
}
export const payroll: PayLine[] = (
  [
    ["Nicole Parker", "Payroll Manager", 2_850, 0, -313.5],
    ["Roger Bennett", "Driver", 980, 245, -107.8],
    ["Diana Foster", "Accountant", 2_100, 120, -231],
    ["Isabel Shaw", "Store Keeper", 920, 184, -101.2],
    ["Theresa Johnson", "Recruiter", 1_650, 0, -181.5],
    ["Kevin Mason", "Line Manager", 2_400, 80, -264],
    ["Alice Whitman", "HR Partner", 1_950, 0, -214.5],
  ] as const
).map(([name, role, basic, overtime, deductions], i) => ({
  id: `EMP-${118 + i * 7}`,
  name,
  role,
  basic,
  overtime,
  deductions,
  net: basic + overtime + deductions,
  account: `7710 2288 ${4471 + i * 113}`,
  approved: i % 3 !== 1,
}));

export const payrollColumns: DataTableColumn<PayLine>[] = [
  {
    id: "name",
    header: "Employee",
    type: "person",
    image: (row) => pictures[row.name],
    description: (row) => row.role,
  },
  { id: "basic", header: "Basic", type: "money", summary: "sum" },
  { id: "overtime", header: "Overtime", type: "money", summary: "sum" },
  { id: "deductions", header: "Deductions", type: "money", summary: "sum" },
  { id: "net", header: "Net Pay", type: "money", summary: "sum", phone: "end" },
  { id: "account", header: "Bank Account", type: "sensitive" },
  { id: "approved", header: "Approved", type: "boolean" },
];

/* Vehicles. */
export interface Vehicle {
  id: string;
  model: string;
  site: string;
  state: "ready" | "bay" | "route" | "repair";
  load: number;
  distance: number;
  fuel: number;
  service: string;
  seen: string;
  driver: string | null;
  page: string;
}
export const vehicles: Vehicle[] = (
  [
    ["PEN-9670", "Isuzu NPR", "New York", "route", 2_450, 48_210, 72],
    ["OSM-9423", "Ford Transit", "Albany", "bay", 640, 91_055, 38],
    ["WCS-6022", "Mitsubishi Canter", "Baltimore", "repair", 0, 120_480, 12],
    ["JOC-5325", "Isuzu NPR", "New York", "ready", 1_900, 33_902, 95],
    ["FUV-9324", "Leyland DAF Dost", "Baltimore", "route", 980, 67_340, 54],
    ["JEU-2523", "Ford Cargo 1615", "Hartford", "ready", 7_200, 154_071, 81],
  ] as const
).map(([id, model, site, state, load, distance, fuel], i) => ({
  id,
  model,
  site,
  state,
  load,
  distance,
  fuel,
  service: day(i * 11 - 6),
  seen: ago(0, i * 2, 7 * i + 3).toISOString(),
  driver: ["Roger Bennett", "Isabel Shaw", null, null, "Kevin Mason", null][i] ?? null,
  page: `/vehicles/${id.replace(" ", "-").toLowerCase()}`,
}));

/* Students. */
export interface Student {
  id: string;
  name: string;
  grade: string;
  attendance: number;
  average: number;
  subjects: string[];
  guardian: string;
}
export const students: Student[] = [
  ["Steven Wilkinson", "Grade 10", 0.964, 78],
  ["Frances Richards", "Grade 11", 0.991, 91],
  ["Kenneth Palmer", "Grade 10", 0.872, 64],
  ["Angela Nightingale", "Grade 12", 0.948, 85],
  ["Dylan Gardner", "Grade 11", 0.903, 71],
  ["Sophie De Zellers", "Grade 12", 0.979, 88],
].map(([name, grade, attendance, average], i) => ({
  id: `S-${4012 + i * 3}`,
  name: String(name),
  grade: String(grade),
  attendance: Number(attendance),
  average: Number(average),
  subjects: ["Math", "Physics", "History", "English", "Art"].filter((_, j) => (i + j) % 2),
  guardian: ["(212) 555-0120", "(212) 555-0184", "(212) 555-0103"][i % 3] ?? "",
}));
