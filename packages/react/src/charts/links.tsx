import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

/** A period in milliseconds, both ends included. */
export type ChartRange = readonly [from: number, to: number];

interface Links {
  /** The moment someone points at, and the chart they do it in. */
  at: { ms: number; home: string } | null;
  setAt: (at: Links["at"]) => void;
  range: ChartRange | null;
  setRange: (range: ChartRange | null) => void;
}

const Linked = createContext<Links | null>(null);
export const useChartLinks = () => useContext(Linked);

export interface LinkedChartsProps {
  /** Charts over time, anywhere inside. */
  children: ReactNode;
}

/**
 * Ties charts of the same period together. Pointing at a date in one marks that date in all of
 * them, with their numbers, and looking closer at a period in one does the same in the others.
 */
export function LinkedCharts({ children }: LinkedChartsProps) {
  const [at, setAt] = useState<Links["at"]>(null);
  const [range, setRange] = useState<ChartRange | null>(null);
  const value = useMemo(() => ({ at, setAt, range, setRange }), [at, range]);
  return <Linked.Provider value={value}>{children}</Linked.Provider>;
}
