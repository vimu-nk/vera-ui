import {
  createContext,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useShortcut } from "../lib/overlay";
import { readStored, useSavedState, writeStored } from "../lib/stored";

/** open: icons and labels. rail: icons only. hidden: out of the way. */
export type SideNavigationState = "open" | "rail" | "hidden";

export interface SideNavigationControls {
  state: SideNavigationState;
  setState: (state: SideNavigationState) => void;
  /** Opens it, or folds it away again. On phones it opens the menu panel. */
  toggle: () => void;
  /** What folding does: leaves a rail of icons, or hides it completely. */
  collapse: "rail" | "hidden";
  /** The keys that fold and open it, for a tooltip. `null` is none. */
  shortcut: readonly string[] | null;
  /** Phones: whether the panel is open. */
  phoneOpen: boolean;
  setPhoneOpen: (open: boolean) => void;
  /** Width while open, in pixels. `null` is the standard width. */
  width: number | null;
  setWidth: (width: number | null) => void;
  /** Folds it to the rail while a second navigation is on screen. Returns the undo. */
  holdRail: () => () => void;
}

const ControlsContext = createContext<SideNavigationControls | null>(null);

/** True inside a Side Navigation that is folded to icons, so parts inside can fit. */
export const RailContext = createContext(false);

/** The Side Navigation's state, to open or fold it from anywhere. Null without a provider. */
export function useSideNavigation(): SideNavigationControls | null {
  return useContext(ControlsContext);
}

export interface SideNavigationProviderProps {
  /**
   * How it starts, before people choose for themselves. Left out, it is open on wide screens
   * and a rail on tablets.
   */
  defaultState?: SideNavigationState;
  /** What folding does: leave a rail of icons, or hide it completely. @default "rail" */
  collapse?: "rail" | "hidden";
  /** Remembers the state and width under this key in local storage. */
  storageKey?: string;
  /** Keys that fold and open it from anywhere. Pass `null` for none. @default ["mod", "b"] */
  shortcut?: readonly string[] | null;
  children: ReactNode;
}

interface Saved {
  state?: SideNavigationState;
  width?: number | null;
}

const FOLD_KEYS = ["mod", "b"] as const;

const isPhone = () => window.matchMedia("(width < 42rem)").matches;

/**
 * Shares the Side Navigation's state with the App Header, the Bottom Navigation and your own
 * parts. Put it around the whole shell.
 */
export function SideNavigationProvider({
  defaultState,
  collapse = "rail",
  storageKey,
  shortcut = FOLD_KEYS,
  children,
}: SideNavigationProviderProps): ReactElement {
  const [saved, setSaved] = useSavedState<Saved>(
    () => readStored<Saved>(storageKey) ?? {},
    () => ({}),
  );
  const [wide, setWide] = useState(true);
  const [held, setHeld] = useState(0);
  const [phoneOpen, setPhoneOpen] = useState(false);

  useEffect(() => {
    const list = window.matchMedia("(width >= 66rem)");
    const update = () => setWide(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, []);

  const chosen = saved.state ?? defaultState ?? (wide ? "open" : collapse);
  const state = held > 0 && chosen === "open" ? "rail" : chosen;

  const save = useCallback(
    (next: Saved) =>
      setSaved((before) => {
        const merged = { ...before, ...next };
        writeStored(storageKey, merged);
        return merged;
      }),
    [storageKey, setSaved],
  );

  const setState = useCallback(
    (next: SideNavigationState) => {
      // Choosing by hand wins over a second navigation that asked for the rail.
      setHeld(0);
      save({ state: next });
    },
    [save],
  );
  const setWidth = useCallback((width: number | null) => save({ width }), [save]);
  const toggle = useCallback(() => {
    if (isPhone()) setPhoneOpen((open) => !open);
    else setState(state === "open" ? collapse : "open");
  }, [collapse, setState, state]);
  const holdRail = useCallback(() => {
    setHeld((n) => n + 1);
    return () => setHeld((n) => Math.max(0, n - 1));
  }, []);

  useShortcut(shortcut ?? undefined, toggle);

  const width = saved.width ?? null;
  const value = useMemo(
    () => ({
      state,
      setState,
      toggle,
      collapse,
      shortcut,
      phoneOpen,
      setPhoneOpen,
      width,
      setWidth,
      holdRail,
    }),
    [state, setState, toggle, collapse, shortcut, phoneOpen, width, setWidth, holdRail],
  );
  return <ControlsContext.Provider value={value}>{children}</ControlsContext.Provider>;
}
