import type { ColumnOption, ComparisonFact, DataTableColumn } from "@vera-ui/react";
import { faces } from "../data-display/data";

/* A payroll run, with people in departments. */
export interface PayEntry {
  id: string;
  name: string;
  department: string;
  grade: string;
  basic: number;
  overtime: number | null;
  allowance: number;
  tax: number;
  pension: number;
  from: string;
  checked: boolean;
}
export const netOf = (row: PayEntry): number =>
  row.basic + (row.overtime ?? 0) + row.allowance - row.tax - row.pension;

const pictures: Record<string, string> = {
  "Nicole Parker": faces.nicole,
  "Roger Bennett": faces.roger,
  "Diana Foster": faces.diana,
};
export const departments: ColumnOption[] = [
  { value: "Finance" },
  { value: "Operations" },
  { value: "People" },
  { value: "Workshop" },
];
export const grades: ColumnOption[] = ["G1", "G2", "G3", "M1", "M2"].map((value) => ({ value }));

export const staff: PayEntry[] = (
  [
    ["Nicole Parker", "Finance", "M1", 2_850, 0, 200],
    ["Diana Foster", "Finance", "G3", 2_100, 120, 100],
    ["Harvey Goodwin", "Finance", "G2", 1_480, 65, 75],
    ["Shannon Allen", "Finance", "G1", 960, null, 50],
    ["Roger Bennett", "Operations", "G1", 980, 245, 50],
    ["Isabel Shaw", "Operations", "G1", 920, 184, 50],
    ["Kevin Mason", "Operations", "M1", 2_400, 80, 200],
    ["Patrick Rodgers", "Operations", "G2", 1_310, 412, 75],
    ["Matthew Fraser", "Operations", "G2", 1_275, 360, 75],
    ["Theresa Johnson", "People", "G3", 1_650, null, 100],
    ["Alice Whitman", "People", "M1", 1_950, null, 200],
    ["Lawrence Sanderson", "Workshop", "G2", 1_180, 523, 75],
    ["Vivian Kirkpatrick", "Workshop", "G3", 1_560, 148, 100],
    ["Nathan Lancaster", "Workshop", "G1", 885, 291, 50],
  ] as const
).map(([name, department, grade, basic, overtime, allowance], i) => ({
  id: `EMP-${118 + i * 7}`,
  name,
  department,
  grade,
  basic,
  overtime,
  allowance,
  tax: Math.round((basic + (overtime ?? 0)) * 0.06),
  pension: Math.round(basic * 0.08),
  from: "2026-12-01",
  checked: i % 3 !== 1,
}));

/** A longer run, for typing in ten thousand rows. */
export const manyStaff = (count: number): PayEntry[] =>
  Array.from({ length: count }, (_, i) => {
    const base = staff[i % staff.length] as PayEntry;
    return { ...base, id: `EMP-${1000 + i}`, name: `${base.name} ${Math.floor(i / 14) + 1}` };
  });

const money = { type: "money", summary: "sum" } as const;
export const staffColumns: DataTableColumn<PayEntry>[] = [
  {
    id: "name",
    header: "Employee",
    type: "person",
    image: (row) => pictures[row.name],
  },
  { id: "department", header: "Department", options: departments },
  { id: "basic", header: "Basic", headerGroup: "Earnings", ...money },
  { id: "overtime", header: "Overtime", headerGroup: "Earnings", ...money },
  { id: "allowance", header: "Allowance", headerGroup: "Earnings", ...money },
  { id: "tax", header: "Tax", headerGroup: "Deductions", ...money },
  { id: "pension", header: "Pension", headerGroup: "Deductions", ...money },
  { id: "net", header: "Net Pay", ...money, value: netOf, phone: "end" },
];

/** The same columns, with rules for what people may type in them. */
export const entryColumns: DataTableColumn<PayEntry>[] = [
  { id: "name", header: "Employee" },
  { id: "grade", header: "Grade", options: grades, edit: { required: true } },
  { id: "basic", header: "Basic", ...money, edit: { required: true, min: 400 } },
  { id: "overtime", header: "Overtime", ...money, edit: { min: 0, max: 600 } },
  { id: "allowance", header: "Allowance", ...money, edit: { min: 0 } },
  { id: "from", header: "Pay From", type: "date", edit: { min: "2026-12-01" } },
  { id: "checked", header: "Checked", type: "boolean", edit: true },
  { id: "net", header: "Net Pay", ...money, value: netOf, phone: "end" },
];

/* A chart of accounts. */
export interface Account {
  id: string;
  name: string;
  kind: "asset" | "liability" | "income" | "expense";
  budget: number;
  actual: number;
  inside?: Account[];
}
const account = (
  id: string,
  name: string,
  kind: Account["kind"],
  numbers: [budget: number, actual: number] | Account[],
): Account => {
  if (!Array.isArray(numbers[0]) && typeof numbers[0] === "number")
    return { id, name, kind, budget: numbers[0], actual: numbers[1] as number };
  const inside = numbers as Account[];
  const total = (key: "budget" | "actual") => inside.reduce((sum, each) => sum + each[key], 0);
  return { id, name, kind, budget: total("budget"), actual: total("actual"), inside };
};
export const accounts: Account[] = [
  account("1000", "Assets", "asset", [
    account("1100", "Cash and Bank", "asset", [
      account("1110", "Petty Cash", "asset", [1_500, 1_324]),
      account("1120", "First National, Checking", "asset", [84_000, 91_207.5]),
      account("1130", "Harbor Bank, Savings", "asset", [30_000, 30_452]),
    ]),
    account("1200", "Receivables", "asset", [
      account("1210", "Trade Customers", "asset", [62_000, 74_809]),
      account("1220", "Staff Loans", "asset", [9_000, 6_400]),
    ]),
  ]),
  account("4000", "Income", "income", [
    account("4100", "Freight", "income", [125_000, 118_403]),
    account("4200", "Warehousing", "income", [41_000, 43_650]),
  ]),
  account("5000", "Expenses", "expense", [
    account("5100", "Fuel", "expense", [32_000, 39_106]),
    account("5200", "Salaries", "expense", [56_000, 54_880]),
    account("5300", "Vehicle Repairs", "expense", [11_000, 14_275]),
  ]),
];
export const accountColumns: DataTableColumn<Account>[] = [
  { id: "name", header: "Account" },
  { id: "id", header: "Code" },
  { id: "budget", header: "Budget", type: "money", summary: "sum" },
  { id: "actual", header: "Actual", type: "money", summary: "sum" },
  {
    id: "used",
    header: "Used",
    type: "percent",
    value: (row) => row.actual / row.budget,
  },
];

/* Stock. */
export interface Part {
  id: string;
  name: string;
  bay: string;
  stock: number;
  reorder: number;
  expires: string | null;
}
export const parts: Part[] = (
  [
    ["P-1042", "Brake Pads, Front", "A-03", 4, 12, null],
    ["P-1077", "Engine Oil 15W-40", "B-11", 38, 20, "2027-08-31"],
    ["P-1103", "Air Filter", "A-07", 0, 10, null],
    ["P-1156", "Coolant, 5 Liters", "B-12", 22, 15, "2026-12-20"],
    ["P-1190", "Wiper Blades", "A-09", 46, 20, null],
    ["P-1214", "Battery 12V 100Ah", "C-02", 7, 6, "2028-03-31"],
    ["P-1261", "Clutch Plate", "C-05", 3, 5, null],
  ] as const
).map(([id, name, bay, stock, reorder, expires]) => ({ id, name, bay, stock, reorder, expires }));
export const partColumns: DataTableColumn<Part>[] = [
  { id: "name", header: "Part" },
  { id: "id", header: "Number" },
  { id: "bay", header: "Bay" },
  { id: "stock", header: "In Stock", type: "number" },
  { id: "reorder", header: "Reorder At", type: "number" },
  { id: "expires", header: "Expires", type: "date" },
];

/* Approval steps, in an order people decide. */
export interface Step {
  id: string;
  name: string;
  who: string;
  days: number;
}
export const steps: Step[] = [
  { id: "check", name: "Check the Figures", who: "Diana Foster", days: 1 },
  { id: "manager", name: "Line Manager Approves", who: "Kevin Mason", days: 2 },
  { id: "finance", name: "Finance Approves", who: "Nicole Parker", days: 2 },
  { id: "bank", name: "Send to the Bank", who: "Diana Foster", days: 1 },
  { id: "slips", name: "Send Pay Slips", who: "Theresa Johnson", days: 1 },
];
export const stepColumns: DataTableColumn<Step>[] = [
  { id: "name", header: "Step" },
  { id: "who", header: "Who", type: "person", image: (row) => pictures[row.who] },
  { id: "days", header: "Time Allowed", type: "unit", unit: "day" },
];

/* Delivery slots. */
export interface Slot {
  id: string;
  time: string;
  bay: string;
  left: number;
  fee: number;
}
export const slots: Slot[] = [
  { id: "s1", time: "8:00 AM to 10:00 AM", bay: "Bay 2", left: 3, fee: 0 },
  { id: "s2", time: "10:00 AM to 12:00 PM", bay: "Bay 4", left: 0, fee: 0 },
  { id: "s3", time: "1:00 PM to 3:00 PM", bay: "Bay 1", left: 5, fee: 15 },
  { id: "s4", time: "3:00 PM to 5:00 PM", bay: "Bay 2", left: 1, fee: 15 },
];
export const slotColumns: DataTableColumn<Slot>[] = [
  { id: "time", header: "Time" },
  { id: "bay", header: "Bay" },
  { id: "left", header: "Places Left", type: "number" },
  { id: "fee", header: "Fee", type: "money" },
];

/* Vehicles to compare. */
export interface Van {
  id: string;
  name: string;
  price: number;
  load: number;
  volume: number;
  range: number;
  service: number;
  seats: number;
  warranty: number;
  camera: boolean;
  lift: boolean;
  fuel: string;
  gearbox: string;
}
export const vans: Van[] = [
  {
    id: "npr",
    name: "Isuzu NPR 75",
    price: 148_500,
    load: 4_300,
    volume: 21,
    range: 620,
    service: 15_000,
    seats: 3,
    warranty: 36,
    camera: true,
    lift: false,
    fuel: "Diesel",
    gearbox: "Manual",
  },
  {
    id: "canter",
    name: "Fuso Canter 7C15",
    price: 154_000,
    load: 4_120,
    volume: 23,
    range: 580,
    service: 20_000,
    seats: 3,
    warranty: 36,
    camera: true,
    lift: true,
    fuel: "Diesel",
    gearbox: "Automatic",
  },
  {
    id: "ultra",
    name: "Ford Cargo 750",
    price: 119_500,
    load: 3_900,
    volume: 19,
    range: 540,
    service: 20_000,
    seats: 3,
    warranty: 24,
    camera: false,
    lift: false,
    fuel: "Diesel",
    gearbox: "Manual",
  },
  {
    id: "partner",
    name: "Leyland DAF Partner",
    price: 106_000,
    load: 3_650,
    volume: 18,
    range: 510,
    service: 15_000,
    seats: 3,
    warranty: 24,
    camera: false,
    lift: false,
    fuel: "Diesel",
    gearbox: "Manual",
  },
];
export const vanFacts: ComparisonFact<Van>[] = [
  {
    id: "price",
    header: "Price",
    headerGroup: "Cost",
    type: "money",
    better: "lower",
  },
  {
    id: "service",
    header: "Service Every",
    headerGroup: "Cost",
    type: "unit",
    unit: "kilometer",
    better: "higher",
  },
  {
    id: "warranty",
    header: "Warranty",
    headerGroup: "Cost",
    type: "unit",
    unit: "month",
    better: "higher",
  },
  {
    id: "load",
    header: "Payload",
    headerGroup: "Work",
    type: "unit",
    unit: "kilogram",
    better: "higher",
  },
  {
    id: "volume",
    header: "Load Space",
    headerGroup: "Work",
    value: (row) => `${row.volume} m³`,
    help: "Inside the box, with the doors closed.",
  },
  {
    id: "range",
    header: "Range",
    headerGroup: "Work",
    type: "unit",
    unit: "kilometer",
    better: "higher",
  },
  { id: "lift", header: "Tail Lift", headerGroup: "Work", type: "boolean" },
  { id: "seats", header: "Seats", headerGroup: "Cab", type: "number" },
  { id: "fuel", header: "Fuel", headerGroup: "Cab" },
  { id: "gearbox", header: "Gearbox", headerGroup: "Cab" },
  { id: "camera", header: "Reversing Camera", headerGroup: "Cab", type: "boolean" },
];

/* How each branch is doing. */
export interface Branch {
  id: string;
  name: string;
  region: string;
  sales: number;
  /** Against last month, as a part of 1. */
  change: number;
  profit: number;
  late: number;
}
export const branches: Branch[] = (
  [
    ["New York City", "Mid-Atlantic", 84_200, 0.124, 13_100, 0.02],
    ["Albany", "Upstate New York", 51_300, 0.031, 4_200, 0.06],
    ["Baltimore", "Chesapeake", 38_900, -0.082, -2_600, 0.14],
    ["Boston", "New England", 62_750, 0.067, 8_800, 0.04],
    ["Portland", "New England", 21_400, 0.212, 950, 0.09],
    ["Newark", "Mid-Atlantic", 29_600, -0.015, -1_100, 0.11],
    ["Hartford", "New England", 44_100, 0.004, 3_050, 0.05],
    ["Buffalo", "Upstate New York", 17_850, -0.141, -4_300, 0.18],
  ] as const
).map(([name, region, sales, change, profit, late]) => ({
  id: name,
  name,
  region,
  sales,
  change,
  profit,
  late,
}));
export const branchColumns: DataTableColumn<Branch>[] = [
  { id: "name", header: "Branch" },
  { id: "region", header: "Region" },
  { id: "sales", header: "Sales", type: "money", format: { decimals: 0 } },
  { id: "change", header: "Change", type: "percent", format: { decimals: 1, signed: true } },
  { id: "profit", header: "Profit", type: "money", format: { decimals: 0 } },
  { id: "late", header: "Late Orders", type: "percent" },
];
