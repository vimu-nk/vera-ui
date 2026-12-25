import { USD } from "./data";

/** The same made-up numbers every time, so pictures and tests don't change. */
function dice(seed: number) {
  let at = seed;
  return () => {
    at = (at * 16807) % 2147483647;
    return at / 2147483647;
  };
}
const bell = (roll: () => number, middle: number, wide: number) =>
  middle + (roll() + roll() + roll() + roll() - 2) * wide;
const day = (from: number, i: number) => new Date(from + i * 86_400_000).toISOString().slice(0, 10);

export const M = 1_000_000;
export const money = { ...USD, compact: true } as const;

export const cashChange = [
  { label: "Opening Balance", value: 120 * M, total: true },
  { label: "Customers Paid", value: 148 * M },
  { label: "New Loan", value: 40 * M },
  { label: "Salaries", value: -96 * M },
  { label: "Suppliers", value: -58 * M },
  { label: "Tax", value: -21 * M },
  { label: "Closing Balance", total: true },
];

export const payBands = [
  { label: "Grade 1", from: 1_300, to: 1_900, mark: 1_560, note: "184 people" },
  { label: "Grade 2", from: 1_700, to: 2_600, mark: 2_080, note: "142 people" },
  { label: "Grade 3", from: 2_400, to: 3_700, mark: 3_220, note: "96 people" },
  { label: "Grade 4", from: 3_400, to: 5_200, mark: 5_360, note: "41 people" },
  { label: "Grade 5", from: 4_800, to: 7_600, mark: 6_100, note: "17 people" },
];
export const surveys = [
  {
    label: "I Know What Is Expected of Me",
    values: { no2: 3, no1: 7, so: 12, yes1: 48, yes2: 30 },
  },
  { label: "My Manager Helps Me Grow", values: { no2: 6, no1: 14, so: 20, yes1: 38, yes2: 22 } },
  { label: "I Have the Tools I Need", values: { no2: 12, no1: 26, so: 18, yes1: 31, yes2: 13 } },
  {
    label: "I Would Recommend Working Here",
    values: { no2: 8, no1: 13, so: 24, yes1: 35, yes2: 20 },
  },
];
export const answers = [
  { key: "no2", name: "Strongly Disagree", side: "below" },
  { key: "no1", name: "Disagree", side: "below" },
  { key: "so", name: "Neither", side: "middle" },
  { key: "yes1", name: "Agree", side: "above" },
  { key: "yes2", name: "Strongly Agree", side: "above" },
] as const;
export const overBudget = [
  { label: "Engineering", value: 6.2 * M },
  { label: "Operations", value: -3.1 * M },
  { label: "Maintenance", value: 4.4 * M },
  { label: "Marketing", value: -5.8 * M },
  { label: "People", value: -0.9 * M },
];

export const passRates = [
  { label: "Math", values: { before: 0.71, now: 0.83 } },
  { label: "Science", values: { before: 0.84, now: 0.88 } },
  { label: "English", values: { before: 0.92, now: 0.94 } },
  { label: "History", values: { before: 0.9, now: 0.86 } },
  { label: "Geography", values: { before: 0.95, now: 0.97 } },
];

const exam = dice(41);
export const scores = Array.from({ length: 256 }, () =>
  Math.round(Math.max(8, Math.min(99, bell(exam, 58, 26)))),
);
const handle = dice(77);
export const handling = [
  { label: "Morning", middle: 14, wide: 6 },
  { label: "Afternoon", middle: 18, wide: 8 },
  { label: "Evening", middle: 23, wide: 12 },
  { label: "Night", middle: 17, wide: 5 },
].map(({ label, middle, wide }) => ({
  label,
  values: [
    ...Array.from(
      { length: 60 },
      () => Math.round(Math.max(3, bell(handle, middle, wide)) * 10) / 10,
    ),
    ...(label === "Evening" ? [58, 63.5] : []),
  ],
}));

export const branchRanks = [
  { label: "New York", values: [92, 95, 97, 99] },
  { label: "Albany", values: [88, 84, 81, 79] },
  { label: "Baltimore", values: [74, 80, 89, 94] },
  { label: "Portland", values: [70, 72, 75, 82] },
  { label: "Yonkers", values: [81, 78, 72, 70] },
  { label: "Atlantic City", values: [62, 66, 70, 69] },
];

const study = dice(19);
const NAMES = ["Neil", "Karen", "Roger", "Diana", "Kevin", "Timothy", "Isabel", "Marian"];
const LAST = ["Parker", "Shaw", "Foster", "Jamieson", "Bennett", "Goddard"];
export const students = Array.from({ length: 46 }, (_, i) => {
  const hours = Math.round((2 + study() * 16) * 10) / 10;
  return {
    name: `${NAMES[i % NAMES.length]} ${LAST[(i * 5 + Math.floor(i / 8)) % LAST.length]}`,
    hours,
    score: Math.round(Math.max(12, Math.min(98, 34 + hours * 3.1 + (study() - 0.5) * 30))),
    lessons: Math.round(8 + study() * 30),
    stream: ["Science", "Commerce", "Arts"][i % 3] as string,
  };
});

export const lateReasons = [
  { label: "Paperwork Missing", value: 164 },
  { label: "Vehicle Not Ready", value: 118 },
  { label: "Weather", value: 21 },
  { label: "Driver Absent", value: 47 },
  { label: "Wrong Address", value: 29 },
  { label: "Loading Bay Full", value: 72 },
  { label: "Other", value: 14 },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const gateHours = Array.from(
  { length: 12 },
  (_, i) => `${((i + 6) % 12) + 1} ${i + 7 < 12 ? "AM" : "PM"}`,
);
const gate = dice(5);
export const gateRows = DAYS.map((label, d) => ({
  label,
  values: gateHours.map((_, h) =>
    d === 6 && h > 6
      ? null
      : Math.round(
          (Math.exp(-((h - 3) ** 2) / 5) * 90 + Math.exp(-((h - 8) ** 2) / 6) * 70 + 12) *
            (d > 4 ? 0.45 : 1) *
            (0.85 + gate() * 0.3),
        ),
  ),
}));

const leave = dice(9);
export const absences = Array.from({ length: 183 }, (_, i) => {
  const date = day(Date.UTC(2026, 6, 1), i);
  const weekday = new Date(date).getUTCDay();
  return {
    date,
    value:
      weekday === 0 || weekday === 6 || date > "2026-12-22"
        ? null
        : Math.round(leave() * 9 + (weekday === 1 ? 6 : 0) + (i % 41 === 0 ? 12 : 0)),
  };
});
export const holidays = {
  "2026-09-07": "Labor Day",
  "2026-12-25": "Christmas Day",
};

export const hiring = [
  { label: "Applied", value: 1240 },
  { label: "Screened", value: 486 },
  { label: "Interviewed", value: 152 },
  { label: "Offered", value: 41 },
  { label: "Joined", value: 34 },
];

export const costs = [
  {
    label: "Engineering",
    children: [
      { label: "Salaries", value: 52 * M },
      { label: "Cloud", value: 21 * M },
      { label: "Licenses", value: 11.2 * M },
    ],
  },
  {
    label: "Operations",
    children: [
      { label: "Salaries", value: 38 * M },
      { label: "Fuel", value: 14 * M },
      { label: "Rent", value: 9.5 * M },
    ],
  },
  {
    label: "Maintenance",
    children: [
      { label: "Spare Parts", value: 29 * M },
      { label: "Contractors", value: 18.8 * M },
    ],
  },
  { label: "Marketing", value: 39.1 * M },
  { label: "People", value: 18.6 * M },
  { label: "Legal", value: 6.4 * M },
];

export const flows = [
  { from: "Sales", to: "Income", value: 310 * M },
  { from: "Services", to: "Income", value: 128 * M },
  { from: "Rentals", to: "Income", value: 44 * M },
  { from: "Income", to: "People", value: 214 * M },
  { from: "Income", to: "Operations", value: 132 * M },
  { from: "Income", to: "Tax", value: 48 * M },
  { from: "Income", to: "Profit", value: 88 * M },
  { from: "Operations", to: "Fuel", value: 57 * M },
  { from: "Operations", to: "Repairs", value: 46 * M },
  { from: "Operations", to: "Rent", value: 29 * M },
];

export const months = (i: number) => `2026-${String(i + 1).padStart(2, "0")}`;
const sites = dice(31);
export const branchSales = Array.from({ length: 12 }, (_, i) => ({
  month: months(i),
  newYork: Math.round(82 + i * 2.1 + sites() * 8),
  albany: Math.round(61 - i * 1.4 + sites() * 7),
  baltimore: Math.round(38 + i * 2.8 + sites() * 6),
  portland: Math.round(29 + Math.sin(i / 1.8) * 9 + sites() * 5),
  yonkers: i === 4 ? null : Math.round(44 + sites() * 10),
  atlantic: Math.round(22 + i * 0.6 + sites() * 5),
}));
export const branchSeries = [
  { key: "newYork", name: "New York" },
  { key: "albany", name: "Albany" },
  { key: "baltimore", name: "Baltimore" },
  { key: "portland", name: "Portland" },
  { key: "yonkers", name: "Yonkers" },
  { key: "atlantic", name: "Atlantic City" },
] as const;

export const sales = [31, 34, 33, 39, 42, 40, 47, 45, 51, 49, 56, 38].map((amount, i) => ({
  month: months(i),
  sales: amount * M,
  plan: (32 + i * 2) * M,
  before: (27 + i * 1.7 + (i % 3) * 2) * M,
}));

/** Cold store temperature, every six hours, with one door left open. */
const cold = dice(1);
export const fridge = Array.from({ length: 48 }, (_, i) => ({
  at: new Date(Date.UTC(2026, 11, 10) + i * 6 * 3_600_000).toISOString(),
  degrees: Math.round((i === 29 ? 9.4 : i === 30 ? 8.6 : 4.8 + (cold() - 0.5) * 2.6) * 10) / 10,
}));
/** Minutes to answer a call. From October a new menu made it better. */
const calls = dice(88);
export const answerTimes = Array.from({ length: 30 }, (_, i) => ({
  week: day(Date.UTC(2026, 4, 25), i * 7),
  minutes: Math.round((i < 19 ? 6.4 : 5) * 10 + (calls() - 0.5) * 16) / 10,
}));

/** Orders and problems a day, over a year, for looking closer. */
const orders = dice(12);
export const daily = Array.from({ length: 356 }, (_, i) => {
  const date = day(Date.UTC(2026, 0, 1), i);
  const weekend = [0, 6].includes(new Date(date).getUTCDay());
  return {
    date,
    orders: Math.round(
      (420 + i * 0.6 + Math.sin(i / 24) * 60) * (weekend ? 0.72 : 1) + orders() * 60,
    ),
    problems: Math.round(12 + Math.sin(i / 30) * 5 + orders() * 8 + (i > 228 && i < 240 ? 22 : 0)),
  };
});
export const happenings = [
  {
    at: "2026-04-14",
    label: "New Year Holiday",
    description: "Most branches closed for three days.",
  },
  {
    at: "2026-08-19",
    label: "Payment Outage",
    description: "Card payments were down for nine hours.",
    tone: "danger",
  },
  { at: "2026-11-02", label: "New App", description: "The new ordering app opened to everyone." },
] as const;

export const invoices = Array.from({ length: 148 }, (_, i) => ({
  number: `INV-${2100 + i}`,
  due: day(Date.UTC(2026, 11, 22), 28 - Math.floor((i * i) / 150)),
  amount: 400 + ((i * 7919) % 460) * 10,
}));

const history = (values: number[], by = 1) => values.map((value) => value * by);
export const scorecard = [
  {
    label: "Customers",
    measures: [
      {
        label: "On-Time Delivery",
        actual: 0.941,
        target: 0.95,
        format: { type: "percent", decimals: 1 },
        change: 0.012,
        history: history([91, 90, 92, 92, 93, 91, 92, 93, 94, 93, 93, 94], 0.01),
        note: "Diana Shaw",
      },
      {
        label: "Complaints per 1,000 Orders",
        actual: 3.1,
        target: 4,
        goal: "limit",
        change: -0.18,
        history: [5.2, 5, 4.8, 4.9, 4.4, 4.6, 4.1, 4, 3.9, 3.6, 3.8, 3.1],
        note: "Roger Foster",
      },
    ],
  },
  {
    label: "Money",
    measures: [
      {
        label: "Sales",
        actual: 56 * M,
        target: 54 * M,
        format: money,
        change: 0.14,
        history: history([31, 34, 33, 39, 42, 40, 47, 45, 51, 49, 49, 56], M),
        note: "Karen Parker",
      },
      {
        label: "Fuel Cost",
        actual: 16.4 * M,
        target: 14 * M,
        goal: "limit",
        format: money,
        change: 0.09,
        history: history([12, 12.4, 13, 12.8, 13.9, 14.2, 14.1, 14.6, 15.2, 15, 15.1, 16.4], M),
        note: "Kevin Bennett",
      },
    ],
  },
  {
    label: "People",
    measures: [
      {
        label: "Open Positions Filled",
        actual: 34,
        target: 34,
        change: 0.06,
        history: [22, 24, 25, 24, 28, 27, 29, 31, 30, 33, 32, 34],
        note: "Marian Jamieson",
      },
      {
        label: "Safety Training Done",
        actual: null,
        target: 1,
        format: { type: "percent" },
        change: null,
        note: "Starts in January",
      },
    ],
  },
] as const;

export const marginTree = {
  id: "margin",
  label: "Operating Margin",
  value: 88 * M,
  format: money,
  change: -0.06,
  children: [
    {
      id: "revenue",
      label: "Revenue",
      value: 482 * M,
      format: money,
      change: 0.05,
      children: [
        { id: "orders", label: "Orders", value: 60_250, change: 0.07 },
        {
          id: "average",
          label: "Average Order",
          value: 8_000,
          format: { ...USD, decimals: 0 },
          change: -0.02,
          sign: "×",
        },
      ],
    },
    {
      id: "costs",
      label: "Costs",
      value: 394 * M,
      format: money,
      change: 0.08,
      goodWhen: "down",
      sign: "−",
      children: [
        {
          id: "people",
          label: "People",
          value: 214 * M,
          format: money,
          change: 0.03,
          goodWhen: "down",
        },
        { id: "fuel", label: "Fuel", value: 57 * M, format: money, change: 0.31, goodWhen: "down" },
        {
          id: "rest",
          label: "Everything Else",
          value: 123 * M,
          format: money,
          change: 0.04,
          goodWhen: "down",
        },
      ],
    },
  ],
} as const;
