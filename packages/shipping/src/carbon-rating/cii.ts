export type CarbonLetter = "A" | "B" | "C" | "D" | "E";
export const LETTERS: readonly CarbonLetter[] = ["A", "B", "C", "D", "E"];

/** What the rules set for one type of ship. */
export interface CarbonRules {
  /** The 2019 reference line is a × deadweight to the power of −c. */
  reference: { a: number; c: number };
  /** Where A, B, C and D end, as shares of the required value. */
  bands: readonly [number, number, number, number];
  /** How far below the reference line the required value lies, for each year. */
  cuts: Readonly<Record<number, number>>;
}

/**
 * The IMO's rules for container ships: reference line MEPC.353(78), rating bands MEPC.354(78), and
 * yearly cuts MEPC.338(76) as amended by MEPC.400(83), which set 2027 to 2030.
 */
export const containerShipRules: CarbonRules = {
  reference: { a: 1984, c: 0.489 },
  bands: [0.83, 0.94, 1.07, 1.19],
  cuts: {
    2023: 0.05,
    2024: 0.07,
    2025: 0.09,
    2026: 0.11,
    2027: 0.13625,
    2028: 0.1625,
    2029: 0.18875,
    2030: 0.215,
  },
};

/** The value a vessel must meet that year, in grams of CO₂ for each tonne carried one mile. */
export function requiredCarbon(
  deadweight: number,
  year: number,
  rules: CarbonRules = containerShipRules,
): number {
  const cut = rules.cuts[year];
  if (cut === undefined) throw new RangeError(`Vera UI: there is no carbon rule for ${year} yet.`);
  return rules.reference.a * deadweight ** -rules.reference.c * (1 - cut);
}

/** Where A, B, C and D end that year. */
export function carbonLimits(deadweight: number, year: number, rules = containerShipRules) {
  const required = requiredCarbon(deadweight, year, rules);
  return rules.bands.map((band) => band * required) as [number, number, number, number];
}

/** What a vessel really emitted: CO₂ in tonnes over a distance in nautical miles. */
export const attainedCarbon = (co2: number, distance: number, deadweight: number) =>
  distance > 0 ? (co2 * 1e6) / (deadweight * distance) : 0;

export const carbonLetter = (attained: number, limits: readonly number[]): CarbonLetter =>
  LETTERS[limits.filter((limit) => attained > limit).length] as CarbonLetter;
