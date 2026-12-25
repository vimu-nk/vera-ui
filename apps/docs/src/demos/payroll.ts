/** One month's pay, for the examples about entering and adding up. */
export interface PayLine {
  id: string;
  name: string;
  department: string;
  basic: number;
  overtime: number;
  deductions: number;
}

export const payroll: PayLine[] = (
  [
    ["Nicole Parker", "Finance", 3433, 0, 412],
    ["Tom Beckett", "Warehouse", 2450, 245, 294],
    ["Grace Oakley", "IT", 3900, 0, 468],
    ["Scott Foster", "Transport", 2280, 380, 273],
    ["Diana Holt", "Transport", 2310, 190, 277],
    ["Arthur Reed", "Finance", 4200, 0, 504],
    ["Isabel Shaw", "Warehouse", 2190, 146, 262],
    ["Kevin Mason", "Warehouse", 2240, 0, 268],
  ] as const
).map(([name, department, basic, overtime, deductions], i) => ({
  id: `E-${1042 + i * 7}`,
  name,
  department,
  basic,
  overtime,
  deductions,
}));
