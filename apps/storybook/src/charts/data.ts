/** Two years of monthly pay, in dollars. December 2026 is not over yet. */
const PAY = [
  398, 402, 410, 407, 415, 431, 428, 426, 433, 441, 447, 462, 412, 418, 431, 428, 436, 452, 449,
  455, 461, 472, 468, 291,
];
const month = (i: number) =>
  `${2025 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`;

export const payroll = PAY.map((millions, i) => ({
  month: month(i),
  pay: millions * 1_000_000,
  overtime: Math.round(millions * 0.06 + ((i * 7) % 5) * 1.4) * 1_000_000,
}));
export const payThisYear = payroll.slice(12);

/** Attendance by branch. Albany sent nothing in July. */
export const attendance = [
  [0.94, 0.89, 0.91],
  [0.93, 0.9, 0.92],
  [0.945, 0.885, 0.915],
  [0.92, 0.87, 0.9],
  [0.935, 0.88, 0.925],
  [0.95, 0.895, 0.93],
  [0.94, null, 0.92],
  [0.925, 0.91, 0.935],
  [0.93, 0.915, 0.94],
  [0.945, 0.92, 0.935],
  [0.95, 0.93, 0.945],
].map(([newYork, albany, baltimore], i) => ({ month: month(i + 12), newYork, albany, baltimore }));
export const branches = [
  { key: "newYork", name: "New York" },
  { key: "albany", name: "Albany" },
  { key: "baltimore", name: "Baltimore" },
] as const;

/** Support requests waiting, every hour of one day in Chicago. */
export const queue = [
  4, 3, 2, 2, 1, 2, 5, 9, 18, 27, 31, 29, 22, 24, 28, 26, 21, 17, 12, 9, 8, 7, 6, 5,
].map((waiting, i) => ({
  // 5:00 AM UTC is midnight in Chicago.
  at: new Date(Date.UTC(2026, 11, 21, 5) + i * 3_600_000).toISOString(),
  waiting,
}));

/** Rainwater tank level, one reading a day, with a forecast. */
export const water = Array.from({ length: 42 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 10, 20 + i)).toISOString().slice(0, 10);
  const level = Math.round(68 + Math.sin(i / 4.2) * 11 - i * 0.45);
  const spread = Math.max(0, i - 32) * 1.6;
  return {
    date,
    level,
    low: i >= 32 ? level - spread : null,
    high: i >= 32 ? level + spread : null,
  };
});

/** Exam results by subject. */
export const exams = [
  { subject: "Math", passed: 212, failed: 38, absent: 6 },
  { subject: "Science", passed: 226, failed: 22, absent: 8 },
  { subject: "English", passed: 241, failed: 11, absent: 4 },
  { subject: "History", passed: 248, failed: 5, absent: 3 },
  { subject: "Geography", passed: 233, failed: 17, absent: 6 },
];

/** Where the money went, in dollars. */
export const spending = [
  { department: "Engineering and Technology", spent: 84_200_000 },
  { department: "Customer Operations", spent: 61_500_000 },
  { department: "Vehicle Maintenance", spent: 47_800_000 },
  { department: "Sales and Marketing", spent: 39_100_000 },
  { department: "Human Resources", spent: 18_600_000 },
  { department: "Finance and Legal", spent: 16_400_000 },
];

/** Vehicle bays in use, by shift. */
export const bays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => ({
  day,
  morning: [31, 34, 29, 36, 38, 17][i] as number,
  evening: [22, 25, 24, 27, 33, 12][i] as number,
}));

/** Money in and out each month. */
export const cash = [42, 18, -12, 25, -31, 8, 37, 44, -6, 29].map((net, i) => ({
  month: month(i + 12),
  net: net * 100_000,
}));

/** Energy by source over a year, in kilowatt hours. */
export const energy = Array.from({ length: 12 }, (_, i) => ({
  month: month(i + 12),
  grid: Math.round(5200 - Math.sin(((i + 1) / 12) * Math.PI) * 1500 + (i % 3) * 120),
  solar: Math.round(1400 + Math.sin(((i + 1) / 12) * Math.PI) * 1700),
  generator: Math.round(420 + ((i * 5) % 4) * 90),
}));
export const sources = [
  { key: "grid", name: "Grid" },
  { key: "solar", name: "Solar" },
  { key: "generator", name: "Generator" },
] as const;

export const USD = { type: "currency" } as const;
export const PERCENT = { type: "percent" } as const;

/** Containers moved through three terminals each week, in TEU. The last week is not over. */
export const moves = [1840, 1920, 1765, 2010, 2140, 2085, 2230, 2190, 2305, 2260, 2410, 1310].map(
  (teu, i) => ({
    week: new Date(Date.UTC(2026, 9, 5 + i * 7)).toISOString().slice(0, 10),
    newYork: Math.round(teu * 0.55),
    richmond: Math.round(teu * 0.28),
    buffalo: Math.round(teu * 0.17),
    teu,
  }),
);
export const terminals = [
  { key: "newYork", name: "New York" },
  { key: "richmond", name: "Richmond" },
  { key: "buffalo", name: "Buffalo" },
] as const;

/** Vessels that arrived within a day of the plan, by month. */
export const onTime = [
  [0.71, 0.64],
  [0.74, 0.66],
  [0.69, 0.61],
  [0.76, 0.68],
  [0.81, 0.7],
  [0.79, 0.73],
  [0.84, 0.72],
  [0.82, 0.75],
  [0.87, 0.77],
  [0.85, 0.74],
  [0.89, 0.79],
  [0.91, 0.8],
].map(([ours, market], i) => ({ month: month(i + 12), ours, market }));
