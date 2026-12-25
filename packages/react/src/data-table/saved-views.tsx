import { CaretDown, Check, Plus, Star, Table as TableIcon, Users } from "@phosphor-icons/react";
import {
  type ReactElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertDialog, AlertDialogContent } from "../alert-dialog/alert-dialog";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { Dialog, DialogClose, DialogContent } from "../dialog/dialog";
import { Field } from "../field/field";
import { Icon } from "../icon/icon";
import { readStored, writeStored } from "../lib/stored";
import { announce } from "../live-announcer/live-announcer";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "../menu/menu";
import { TextInput } from "../text-input/text-input";
import { type AnyTable, useTableContext } from "./context";
import type { TableView } from "./types";
import { applyView } from "./use-data-table";
import { cleanView, viewChanges } from "./view";

export interface SavedView {
  id: string;
  /** In Title Case: "Overdue This Month". */
  name: string;
  /** Only what differs from how the table starts. */
  view: Partial<TableView>;
  /** Everyone sees it, not only the person who made it. */
  shared?: boolean;
  /** This person may use it but not change or delete it. */
  locked?: boolean;
}

export interface SavedViewsState {
  views: readonly SavedView[];
  /** The view the table opens with. */
  defaultId: string | null;
  setViews: (views: readonly SavedView[]) => void;
  setDefaultId: (id: string | null) => void;
}

interface Stored {
  views: readonly SavedView[];
  defaultId: string | null;
}

export interface UseSavedViewsOptions {
  /** Remembers them in this browser. To share views, keep them on your server instead. */
  storageKey?: string;
  /** What to start with, for example from your server. */
  initial?: readonly SavedView[];
  /** The view that opens first. */
  defaultId?: string | null;
  /** Called with every change, to save them on your server. */
  onChange?: (views: readonly SavedView[], defaultId: string | null) => void;
}

function read(key: string | undefined, fallback: Stored): Stored {
  const saved = readStored<Partial<Stored>>(key);
  return saved && Array.isArray(saved.views)
    ? { views: saved.views, defaultId: saved.defaultId ?? null }
    : fallback;
}

/** Keeps a list of saved views, in this browser or on your server. */
export function useSavedViews({
  storageKey,
  initial = [],
  defaultId = null,
  onChange,
}: UseSavedViewsOptions = {}): SavedViewsState {
  const [state, setState] = useState<Stored>(() => read(storageKey, { views: initial, defaultId }));
  const latest = useRef(state);
  const tell = useRef(onChange);
  tell.current = onChange;
  const save = useCallback(
    (change: Partial<Stored>) => {
      const next = { ...latest.current, ...change };
      latest.current = next;
      setState(next);
      writeStored(storageKey, next);
      tell.current?.(next.views, next.defaultId);
    },
    [storageKey],
  );
  // Another tab may have saved something.
  useEffect(() => {
    if (!storageKey) return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      latest.current = read(storageKey, latest.current);
      setState(latest.current);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey]);
  return useMemo(
    () => ({
      ...state,
      setViews: (views) => save({ views }),
      setDefaultId: (id) => save({ defaultId: id }),
    }),
    [state, save],
  );
}

export interface SavedViewsProps {
  /** From `useSavedViews`. */
  saved: SavedViewsState;
  /** What the table shows with no saved view. @default "All Rows" in the table's own words */
  allLabel?: string;
  /** Lets people share a view with everyone. */
  canShare?: boolean;
  table?: AnyTable;
}

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `view-${Date.now()}`;

/**
 * Filters, sorting and columns kept under a name, so "Overdue This Month" is one press away. A
 * dot says when the table has changed since it was saved.
 */
export function SavedViews({
  saved,
  allLabel,
  canShare = false,
  table: given,
}: SavedViewsProps): ReactElement {
  const table = useTableContext(given, "SavedViews");
  const { views, defaultId } = saved;
  const [activeId, setActiveId] = useState<string | null>(null);
  const [naming, setNaming] = useState<"new" | "rename" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const active = views.find((view) => view.id === activeId) ?? null;
  const all =
    allLabel ?? `All ${table.noun[1].replace(/(^|\s)\p{L}/gu, (letter) => letter.toUpperCase())}`;

  // The words people are searching for right now are not part of a view.
  const now = useMemo(() => {
    const { search: _, ...rest } = viewChanges(table.view, table.initialView);
    return rest;
  }, [table.view, table.initialView]);
  const base = useMemo(() => {
    if (!active) return {};
    const { search: _, ...rest } = viewChanges(
      { ...table.initialView, ...cleanView(active.view, table.columns, table.fields) },
      table.initialView,
    );
    return rest;
  }, [active, table.initialView, table.columns, table.fields]);
  const changed = JSON.stringify(now) !== JSON.stringify(base);

  const use = (view: SavedView | null) => {
    setActiveId(view?.id ?? null);
    applyView(table, view?.view ?? {});
    announce(`Showing ${view?.name ?? all}.`);
  };
  // Opens with the default view, unless a link already asked for something else.
  const opened = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: once, when the table first shows
  useLayoutEffect(() => {
    if (opened.current) return;
    opened.current = true;
    const first = views.find((view) => view.id === defaultId);
    if (!first || Object.keys(now).length > 0) return;
    setActiveId(first.id);
    applyView(table, first.view);
  }, []);

  const update = (id: string, change: Partial<SavedView>) =>
    saved.setViews(views.map((view) => (view.id === id ? { ...view, ...change } : view)));
  const mine = views.filter((view) => !view.shared);
  const shared = views.filter((view) => view.shared);
  const item = (view: SavedView | null) => {
    const on = (view?.id ?? null) === (active?.id ?? null);
    return (
      <MenuItem
        key={view?.id ?? "all"}
        aria-current={on || undefined}
        icon={
          <span className="flex size-icon-sm items-center justify-center">
            {on && <Icon icon={Check} weight="bold" />}
          </span>
        }
        onClick={() => use(view)}
      >
        <span className="flex items-center gap-2">
          <span className="truncate">{view?.name ?? all}</span>
          {(view?.id ?? null) === defaultId && (
            <Icon icon={Star} size={12} weight="fill" label="Opens First" className="ms-auto" />
          )}
        </span>
      </MenuItem>
    );
  };

  return (
    <>
      <Menu>
        <MenuTrigger
          render={
            <Button
              variant="secondary"
              startIcon={<Icon icon={active?.shared ? Users : TableIcon} />}
              endIcon={<Icon icon={CaretDown} weight="bold" />}
            />
          }
        >
          <span className="max-w-48 truncate">{active?.name ?? all}</span>
          {changed && (
            <span className="size-1.5 shrink-0 rounded-full bg-table-marker">
              <span className="sr-only">, Changed</span>
            </span>
          )}
        </MenuTrigger>
        <MenuContent>
          {item(null)}
          {mine.length > 0 && (
            <MenuGroup>
              <MenuGroupLabel>My Views</MenuGroupLabel>
              {mine.map(item)}
            </MenuGroup>
          )}
          {shared.length > 0 && (
            <MenuGroup>
              <MenuGroupLabel>Shared Views</MenuGroupLabel>
              {shared.map(item)}
            </MenuGroup>
          )}
          <MenuSeparator />
          {active && changed && !active.locked && (
            <MenuItem
              onClick={() => {
                update(active.id, { view: now });
                announce(`${active.name} saved.`);
              }}
            >
              Save Changes to {active.name}
            </MenuItem>
          )}
          {changed && <MenuItem onClick={() => use(active)}>Undo Changes</MenuItem>}
          <MenuItem icon={<Icon icon={Plus} />} onClick={() => setNaming("new")}>
            Save as New View…
          </MenuItem>
          {(active?.id ?? null) !== defaultId && (
            <MenuItem
              icon={<Icon icon={Star} />}
              onClick={() => {
                saved.setDefaultId(active?.id ?? null);
                announce(`${active?.name ?? all} now opens first.`);
              }}
            >
              Open This View First
            </MenuItem>
          )}
          {active && !active.locked && (
            <>
              <MenuItem onClick={() => setNaming("rename")}>Rename…</MenuItem>
              <MenuItem tone="danger" onClick={() => setDeleting(true)}>
                Delete View…
              </MenuItem>
            </>
          )}
        </MenuContent>
      </Menu>
      <NameDialog
        key={`${naming}${active?.id}`}
        open={naming !== null}
        rename={naming === "rename"}
        name={naming === "rename" ? (active?.name ?? "") : ""}
        shared={naming === "rename" ? Boolean(active?.shared) : false}
        canShare={canShare}
        taken={views
          .filter((view) => naming !== "rename" || view.id !== active?.id)
          .map((view) => view.name.toLowerCase())}
        onClose={() => setNaming(null)}
        onSave={(name, share) => {
          if (naming === "rename" && active) update(active.id, { name, shared: share });
          else {
            const view = { id: newId(), name, view: now, ...(share ? { shared: true } : {}) };
            saved.setViews([...views, view]);
            setActiveId(view.id);
          }
          setNaming(null);
          announce(`${name} saved.`);
        }}
      />
      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent
          title={`Delete “${active?.name ?? ""}”?`}
          description={
            active?.shared
              ? "Everyone who uses this view will lose it. The rows themselves are not touched."
              : "Only the view goes. The rows themselves are not touched."
          }
          actionLabel="Delete View"
          onAction={() => {
            if (!active) return;
            saved.setViews(views.filter((view) => view.id !== active.id));
            if (defaultId === active.id) saved.setDefaultId(null);
            use(null);
          }}
        />
      </AlertDialog>
    </>
  );
}

function NameDialog({
  open,
  rename,
  name: startName,
  shared: startShared,
  canShare,
  taken,
  onClose,
  onSave,
}: {
  open: boolean;
  rename: boolean;
  name: string;
  shared: boolean;
  canShare: boolean;
  taken: readonly string[];
  onClose: () => void;
  onSave: (name: string, shared: boolean) => void;
}): ReactElement {
  const [name, setName] = useState(startName);
  const [shared, setShared] = useState(startShared);
  const [error, setError] = useState<string | null>(null);
  const submit = () => {
    const clean = name.trim();
    if (!clean) setError("Give the view a name.");
    else if (taken.includes(clean.toLowerCase()))
      setError("You already have a view with this name.");
    else onSave(clean, shared);
  };
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        size="sm"
        title={rename ? "Rename View" : "Save as New View"}
        description={
          rename
            ? undefined
            : "Keeps these filters, sorting and columns, so you can come back to them."
        }
        footer={
          <>
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <Button onClick={submit}>{rename ? "Rename" : "Save View"}</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="Name" error={error ?? undefined}>
            <TextInput
              value={name}
              maxLength={60}
              onChange={(event) => {
                setName(event.currentTarget.value);
                setError(null);
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                submit();
              }}
            />
          </Field>
          {canShare && (
            <Checkbox
              label="Share with Everyone"
              description="People who can see this table can use the view."
              checked={shared}
              onCheckedChange={setShared}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
