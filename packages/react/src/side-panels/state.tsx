import {
  createContext,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { useStored } from "../lib/stored";

export interface SidePanelsControls {
  /** The `id` of the panel that is open, or null. */
  open: string | null;
  /** Opens one, instead of another. `null` closes it. */
  setOpen: (id: string | null) => void;
  /** Opens it, or closes it when it is the one that is open. */
  toggle: (id: string) => void;
  /** @internal True when someone has just opened it, so the keyboard should follow. */
  takesFocus: { current: boolean };
  /** @internal False until someone opens one here: a remembered panel never covers a phone. */
  chosen: boolean;
}

const PanelsContext = createContext<SidePanelsControls | null>(null);

/** The Side Panels' state, to open one from anywhere in the app. Null without a provider. */
export function useSidePanels(): SidePanelsControls | null {
  return useContext(PanelsContext);
}

export interface SidePanelsProviderProps {
  /** The panel that is open at first. */
  defaultOpen?: string | null;
  open?: string | null;
  onOpenChange?: (id: string | null) => void;
  /** Remembers the open panel under this key in local storage. */
  storageKey?: string;
  children: ReactNode;
}

/**
 * Shares which Side Panel is open. App Shell already has one inside: use this only to share it
 * with parts outside the shell, or to choose the open panel yourself.
 */
export function SidePanelsProvider({
  defaultOpen = null,
  open: controlled,
  onOpenChange,
  storageKey,
  children,
}: SidePanelsProviderProps): ReactElement {
  const [saved, save] = useStored<string | null>(storageKey, defaultOpen);
  const open = controlled === undefined ? saved : controlled;
  const [chosen, setChosen] = useState(false);
  const takesFocus = useRef(false);
  const current = useRef(open);
  current.current = open;

  const setOpen = useCallback(
    (id: string | null) => {
      takesFocus.current = id !== null;
      setChosen(true);
      save(id);
      onOpenChange?.(id);
    },
    [save, onOpenChange],
  );
  const toggle = useCallback(
    (id: string) => setOpen(current.current === id ? null : id),
    [setOpen],
  );
  const value = useMemo(
    () => ({ open, setOpen, toggle, takesFocus, chosen }),
    [open, setOpen, toggle, chosen],
  );
  return <PanelsContext value={value}>{children}</PanelsContext>;
}
