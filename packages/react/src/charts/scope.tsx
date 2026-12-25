import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import type { ChartModel } from "./model";

/** One end of a measurement. */
export interface ChartPick {
  row: string;
  series: string;
}

/** What a chart shares with its key and with the Chart Frame around it. */
export interface ChartScope {
  /** True inside a Chart Frame, which already has a title and a Show Table button. */
  framed: boolean;
  title: string | undefined;
  view: "chart" | "table";
  /** A height that wins over the chart's own, for full screen. */
  height: number | undefined;
  hidden: ReadonlySet<string>;
  toggle: (key: string) => void;
  /** The series someone is pointing at; the others step back. */
  active: string | null;
  setActive: (key: string | null) => void;
  measuring: boolean;
  picks: readonly ChartPick[];
  pick: (pick: ChartPick) => void;
  report: (model: ChartModel) => void;
}

const Scope = createContext<ChartScope | null>(null);
const nothing = () => {};
const NONE: readonly ChartPick[] = [];

/** The hidden and pointed-at series, kept by the chart itself or by the frame around it. */
export function useSeriesState() {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  const [active, setActive] = useState<string | null>(null);
  const toggle = useCallback((key: string) => {
    setHidden((now) => {
      const next = new Set(now);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }, []);
  return { hidden, toggle, active, setActive };
}

export function ChartScopeProvider({
  value,
  children,
}: {
  value: ChartScope;
  children: ReactNode;
}) {
  return <Scope.Provider value={value}>{children}</Scope.Provider>;
}

/** For a chart inside another one: it keeps to itself, and the frame shows the outer chart. */
export function StandAlone({ children }: { children: ReactNode }) {
  return <Scope.Provider value={null}>{children}</Scope.Provider>;
}

/** The frame's scope, or one of its own for a chart that stands alone. */
export function useChartScope(model: ChartModel): ChartScope {
  const frame = useContext(Scope);
  const own = useSeriesState();
  const report = frame?.report;
  useLayoutEffect(() => report?.(model), [report, model]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: own is a new object each time
  const alone = useMemo<ChartScope>(
    () => ({
      framed: false,
      title: undefined,
      view: "chart",
      height: undefined,
      measuring: false,
      picks: NONE,
      pick: nothing,
      report: nothing,
      ...own,
    }),
    // `toggle` and `setActive` never change.
    [own.hidden, own.active],
  );
  return frame ?? alone;
}
