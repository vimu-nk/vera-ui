/** The numbers of Vera Works, a made-up company, for the charts. */
const month = (i: number) =>
  `${2025 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`;
const day = (from: number, i: number) => new Date(from + i * 86_400_000).toISOString().slice(0, 10);

/** The same numbers every time, so a page never changes under a reader. */
const dice = (seed: number) => {
  let at = seed;
  return () => {
    at = (at * 16807) % 2147483647;
    return at / 2147483647;
  };
};

export const MONEY = { type: "currency" } as const;
export const SHORT = { ...MONEY, compact: true } as const;
export const PERCENT = { type: "percent", decimals: 1 } as const;

/** Monthly pay. December is not over yet. */
export const payroll = [412, 418, 431, 428, 436, 452, 449, 455, 461, 472, 468, 291].map(
  (thousands, i) => ({ month: month(i + 12), pay: thousands * 1000 }),
);

/** Attendance at three branches. Albany sent nothing in July. */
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

export const spending = [
  { department: "Engineering and Technology", spent: 842_000 },
  { department: "Customer Operations", spent: 615_000 },
  { department: "Vehicle Maintenance", spent: 478_000 },
  { department: "Sales and Marketing", spent: 391_000 },
  { department: "Human Resources", spent: 186_000 },
  { department: "Finance and Legal", spent: 164_000 },
];

export const exams = [
  { subject: "Math", passed: 212, failed: 38, absent: 6 },
  { subject: "Science", passed: 226, failed: 22, absent: 8 },
  { subject: "English", passed: 241, failed: 11, absent: 4 },
  { subject: "History", passed: 248, failed: 5, absent: 3 },
  { subject: "Geography", passed: 233, failed: 17, absent: 6 },
];

/** Where the energy came from, in kilowatt hours. */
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

export const sales = [31, 34, 33, 39, 42, 40, 47, 45, 51, 49, 56, 38].map((amount, i) => ({
  month: month(i + 12),
  sales: amount * 10_000,
  plan: (32 + i * 2) * 10_000,
  before: Math.round((27 + i * 1.7 + (i % 3) * 2) * 10_000),
}));

const tide = dice(31);
/** Sales of six branches, in thousands of dollars. */
export const branchSales = Array.from({ length: 12 }, (_, i) => ({
  month: month(i + 12),
  newYork: Math.round(82 + i * 2.1 + tide() * 8),
  albany: Math.round(61 - i * 1.4 + tide() * 7),
  baltimore: Math.round(38 + i * 2.8 + tide() * 6),
  providence: Math.round(29 + Math.sin(i / 1.8) * 9 + tide() * 5),
  raleigh: Math.round(44 + tide() * 10),
  boston: Math.round(22 + i * 0.6 + tide() * 5),
}));
export const sixBranches = [
  { key: "newYork", name: "New York" },
  { key: "albany", name: "Albany" },
  { key: "baltimore", name: "Baltimore" },
  { key: "providence", name: "Providence" },
  { key: "raleigh", name: "Raleigh" },
  { key: "boston", name: "Boston" },
] as const;

const luck = dice(41);
/** The scores of 256 students. */
export const scores = Array.from({ length: 256 }, () =>
  Math.round(Math.max(8, Math.min(99, 58 + (luck() + luck() + luck() + luck() - 2) * 26))),
);

const study = dice(19);
const FIRST = ["Neil", "Karen", "Roger", "Diana", "Kevin", "Timothy", "Isabel", "Marian"];
const LAST = ["Parker", "Shaw", "Foster", "Jamieson", "Bennett", "Goddard"];
export const students = Array.from({ length: 46 }, (_, i) => {
  const hours = Math.round((2 + study() * 16) * 10) / 10;
  return {
    name: `${FIRST[i % FIRST.length]} ${LAST[(i * 5 + Math.floor(i / 8)) % LAST.length]}`,
    hours,
    score: Math.round(Math.max(12, Math.min(98, 34 + hours * 3.1 + (study() - 0.5) * 30))),
    lessons: Math.round(8 + study() * 30),
    course: ["Science", "Business", "Arts"][i % 3] as string,
  };
});

const clock = dice(77);
/** Minutes to clear a vehicle, on four shifts. */
export const handling = [
  { label: "Morning", middle: 14, wide: 6 },
  { label: "Afternoon", middle: 18, wide: 8 },
  { label: "Evening", middle: 23, wide: 12 },
  { label: "Night", middle: 17, wide: 5 },
].map(({ label, middle, wide }) => ({
  label,
  values: [
    ...Array.from({ length: 60 }, () => {
      const minutes = middle + (clock() + clock() + clock() + clock() - 2) * wide;
      return Math.round(Math.max(3, minutes) * 10) / 10;
    }),
    ...(label === "Evening" ? [58, 63.5] : []),
  ],
}));

const gate = dice(5);
export const gateHours = Array.from(
  { length: 12 },
  (_, i) => `${((i + 6) % 12) + 1} ${i + 7 < 12 ? "AM" : "PM"}`,
);
/** Trucks at the gate, for each hour of the week. Sunday closes at 2:00 PM. */
export const gateRows = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, d) => ({
  label,
  values: gateHours.map((_, h) => {
    if (d === 6 && h > 6) return null;
    const rush = Math.exp(-((h - 3) ** 2) / 5) * 90 + Math.exp(-((h - 8) ** 2) / 6) * 70 + 12;
    return Math.round(rush * (d > 4 ? 0.45 : 1) * (0.85 + gate() * 0.3));
  }),
}));

const leave = dice(9);
/** People absent, for each working day since July. */
export const absences = Array.from({ length: 183 }, (_, i) => {
  const date = day(Date.UTC(2026, 6, 1), i);
  const weekday = new Date(date).getUTCDay();
  const closed = weekday === 0 || weekday === 6 || date > "2026-12-22";
  const many = (weekday === 1 ? 6 : 0) + (i % 41 === 0 ? 12 : 0);
  return { date, value: closed ? null : Math.round(leave() * 9 + many) };
});

const cold = dice(1);
/** Cold store temperature, every six hours. On one evening the door was left open. */
export const fridge = Array.from({ length: 48 }, (_, i) => {
  const usual = 4.8 + (cold() - 0.5) * 2.6;
  const degrees = i === 29 ? 9.4 : i === 30 ? 8.6 : usual;
  return {
    at: new Date(Date.UTC(2026, 11, 10) + i * 6 * 3_600_000).toISOString(),
    degrees: Math.round(degrees * 10) / 10,
  };
});

const calls = dice(88);
/** Minutes to answer a call. A new phone menu made it better from October. */
export const answerTimes = Array.from({ length: 30 }, (_, i) => ({
  week: day(Date.UTC(2026, 4, 25), i * 7),
  minutes: Math.round((i < 19 ? 6.4 : 5) * 10 + (calls() - 0.5) * 16) / 10,
}));

const orders = dice(12);
/** Orders and problems for each day of the year. */
export const daily = Array.from({ length: 356 }, (_, i) => {
  const date = day(Date.UTC(2026, 0, 1), i);
  const weekend = [0, 6].includes(new Date(date).getUTCDay());
  const wave = 420 + i * 0.6 + Math.sin(i / 24) * 60;
  return {
    date,
    orders: Math.round(wave * (weekend ? 0.55 : 1) * (0.93 + orders() * 0.14)),
    problems: Math.round((12 + orders() * 9 + (i === 230 ? 46 : 0)) * (weekend ? 0.6 : 1)),
  };
});
