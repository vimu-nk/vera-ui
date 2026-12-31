import { CaretRight, WarningCircle } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { highlight } from "../lib/highlight";
import { Marker } from "../lib/marker";
import { caretMotion } from "../lib/panel";
import { Spinner } from "../lib/spinner";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { treeWords } from "./words";

export interface TreeItem {
  id: string;
  /** What people read. */
  label: string;
  icon?: IconComponent;
  /** What is inside. Leave out for an item that opens nothing. */
  children?: readonly TreeItem[];
  /** It has things inside that are not here yet: `loadChildren` fetches them when it opens. */
  hasChildren?: boolean;
  /** A number at the end, such as how many people are in a department. */
  count?: number;
  /** Something small at the end, such as a Lozenge. Not a button. */
  end?: ReactNode;
  disabled?: boolean;
}

export interface TreeProps {
  /** The top level, with everything inside it. */
  items: readonly TreeItem[];
  /** Names the tree for screen readers: "Departments". */
  label: string;
  /** The `id` of the item on screen. */
  selected?: string | null;
  /** Called with the `id` of the item people chose. */
  onSelectedChange?: (id: string) => void;
  /**
   * Gives every item a checkbox. Checking a branch checks everything inside it, and a branch with
   * only some checked shows a dash.
   */
  checkable?: boolean;
  /** The `id` of each checked item that has nothing inside. Branches follow from these. */
  checked?: readonly string[];
  /** Called with every checked item that has nothing inside. */
  onCheckedChange?: (checked: string[]) => void;
  /** Which branches are open at first. */
  defaultExpanded?: readonly string[];
  /** Which branches are open, when your app keeps it. */
  expanded?: readonly string[];
  /** Called with the branches that are open now. */
  onExpandedChange?: (expanded: string[]) => void;
  /** Fetches what is inside an item with `hasChildren`. Throw to show Try Again. */
  loadChildren?: (item: TreeItem) => Promise<readonly TreeItem[]>;
  /** Shows only items with these words, with the branches that lead to them. */
  search?: string;
  /** Shown when the search finds nothing. @default "Nothing matches." */
  noMatches?: ReactNode;
  className?: string;
}

interface Row {
  item: TreeItem;
  level: number;
  parent: string | null;
  position: number;
  size: number;
  branch: boolean;
  open: boolean;
}

/** Everything under an item that can be checked by itself. */
function leaves(item: TreeItem, kids: (item: TreeItem) => readonly TreeItem[]): string[] {
  const inside = kids(item);
  if (!inside.length) return item.disabled ? [] : [item.id];
  return inside.flatMap((child) => leaves(child, kids));
}

const INDENT = 20;

/**
 * Things inside things: folders, departments, chart of accounts. Arrow keys move and open,
 * typing a letter jumps, and branches can load only when opened. For one level use an
 * Accordion; for the pages of an app use Side Navigation.
 */
export function Tree({
  items,
  label,
  selected,
  onSelectedChange,
  checkable = false,
  checked = [],
  onCheckedChange,
  defaultExpanded = [],
  expanded: controlled,
  onExpandedChange,
  loadChildren,
  search,
  noMatches,
  className,
}: TreeProps): ReactElement {
  const words = useWords("tree", treeWords);
  const write = useCount();
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState<readonly string[]>(defaultExpanded);
  const expanded = controlled ?? own;
  const [loaded, setLoaded] = useState<Record<string, readonly TreeItem[]>>({});
  const [pending, setPending] = useState<Record<string, "loading" | "failed">>({});
  const [active, setActive] = useState<string | null>(null);
  const typed = useRef({ text: "", at: 0 });
  const alive = useRef(true);
  const ticked = useRef(checked);
  ticked.current = checked;
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const kids = (item: TreeItem) => item.children ?? loaded[item.id] ?? [];
  const query = search?.trim().toLowerCase() ?? "";

  // biome-ignore lint/correctness/useExhaustiveDependencies: `kids` reads only `loaded`
  const rows = useMemo(() => {
    const out: Row[] = [];
    const matches = (item: TreeItem): boolean =>
      item.label.toLowerCase().includes(query) || kids(item).some(matches);
    const walk = (list: readonly TreeItem[], level: number, parent: string | null) => {
      const visible = query ? list.filter(matches) : list;
      visible.forEach((item, index) => {
        const inside = kids(item);
        const branch = inside.length > 0 || Boolean(item.hasChildren);
        const open = branch && (query ? inside.some(matches) : expanded.includes(item.id));
        out.push({
          item,
          level,
          parent,
          position: index + 1,
          size: visible.length,
          branch,
          open,
        });
        if (open) walk(inside, level + 1, item.id);
      });
    };
    walk(items, 1, null);
    return out;
  }, [items, loaded, expanded, query]);

  const setExpanded = (next: string[]) => {
    setOwn(next);
    onExpandedChange?.(next);
  };

  const load = async (item: TreeItem) => {
    if (!loadChildren || pending[item.id] === "loading") return;
    setPending((all) => ({ ...all, [item.id]: "loading" }));
    try {
      const found = await loadChildren(item);
      if (!alive.current) return;
      setLoaded((all) => ({ ...all, [item.id]: found }));
      setPending(({ [item.id]: _, ...all }) => all);
      announce(words.loaded(item.label, found.length));
      // A branch checked before it was opened passes its check on to what is inside.
      if (ticked.current.includes(item.id) && found.length) {
        onCheckedChange?.([
          ...ticked.current.filter((id) => id !== item.id),
          ...found.flatMap((child) => leaves(child, (each) => each.children ?? [])),
        ]);
      }
    } catch {
      if (!alive.current) return;
      setPending((all) => ({ ...all, [item.id]: "failed" }));
      announce(words.notLoaded(item.label));
    }
  };

  const setOpen = (row: Row, open: boolean) => {
    if (!row.branch || row.open === open) return;
    setExpanded(open ? [...expanded, row.item.id] : expanded.filter((id) => id !== row.item.id));
    if (open && row.item.hasChildren && !kids(row.item).length) load(row.item);
  };

  const checkState = (item: TreeItem): boolean | "mixed" => {
    const inside = leaves(item, kids);
    const on = inside.filter((id) => checked.includes(id)).length;
    return on === 0 ? false : on === inside.length ? true : "mixed";
  };
  const toggleCheck = (item: TreeItem) => {
    const inside = leaves(item, kids);
    const rest = checked.filter((id) => !inside.includes(id));
    onCheckedChange?.(checkState(item) === true ? rest : [...rest, ...inside]);
  };

  const press = (row: Row) => {
    if (row.item.disabled) return;
    if (pending[row.item.id] === "failed") load(row.item);
    if (onSelectedChange) onSelectedChange(row.item.id);
    else if (checkable) toggleCheck(row.item);
    else setOpen(row, !row.open);
  };

  const focusRow = (row: Row | undefined) => {
    if (!row) return;
    setActive(row.item.id);
    root.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(row.item.id)}"]`)?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, row: Row, index: number) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const handled = () => event.preventDefault();
    switch (event.key) {
      case "ArrowDown":
        handled();
        return focusRow(rows[index + 1]);
      case "ArrowUp":
        handled();
        return focusRow(rows[index - 1]);
      case "Home":
        handled();
        return focusRow(rows[0]);
      case "End":
        handled();
        return focusRow(rows.at(-1));
      case "ArrowRight":
        handled();
        if (row.branch && !row.open) return setOpen(row, true);
        return row.open ? focusRow(rows[index + 1]) : undefined;
      case "ArrowLeft":
        handled();
        if (row.open && !query) return setOpen(row, false);
        return focusRow(rows.find((each) => each.item.id === row.parent));
      case "Enter":
        handled();
        return press(row);
      case " ":
        handled();
        if (checkable && !row.item.disabled) return toggleCheck(row.item);
        return press(row);
      case "*": {
        handled();
        const beside = rows.filter((each) => each.parent === row.parent && each.branch);
        setExpanded([...new Set([...expanded, ...beside.map((each) => each.item.id)])]);
        for (const each of beside)
          if (each.item.hasChildren && !kids(each.item).length) load(each.item);
        return;
      }
      default: {
        if (event.key.length !== 1) return;
        const now = Date.now();
        const text = now - typed.current.at < 600 ? typed.current.text + event.key : event.key;
        typed.current = { text, at: now };
        const from = text.length > 1 ? index : index + 1;
        const order = [...rows.slice(from), ...rows.slice(0, from)];
        focusRow(
          order.find((each) => each.item.label.toLowerCase().startsWith(text.toLowerCase())),
        );
      }
    }
  };

  const ids = rows.map((row) => row.item.id);
  // One stop for the Tab key: where people were, else the selected item, else the first.
  const stop =
    active && ids.includes(active)
      ? active
      : selected && ids.includes(selected)
        ? selected
        : ids[0];

  if (query && rows.length === 0) {
    return (
      <p
        role="status"
        className={cn("px-2 py-1.5 type-body-compact-01 text-tree-count", className)}
      >
        {noMatches ?? words.noMatches}
      </p>
    );
  }

  return (
    <div
      ref={root}
      role="tree"
      aria-label={label}
      aria-multiselectable={checkable || undefined}
      className={cn("relative flex min-w-0 flex-col", className)}
    >
      {onSelectedChange && (
        <Marker
          axis="y"
          watch={selected}
          inset={6}
          className="start-0 z-1 rounded-full bg-tree-marker"
        />
      )}
      {rows.map((row, index) => {
        const { item, level, branch, open } = row;
        const chosen = Boolean(onSelectedChange) && item.id === selected;
        const state = pending[item.id];
        const check = checkable ? checkState(item) : undefined;
        const pad = (level - 1) * INDENT;
        return (
          <div
            key={item.id}
            role="treeitem"
            data-id={item.id}
            data-nav-current={chosen || undefined}
            aria-level={level}
            aria-posinset={row.position}
            aria-setsize={row.size}
            aria-expanded={branch ? open : undefined}
            aria-selected={onSelectedChange ? chosen : undefined}
            aria-checked={check}
            aria-disabled={item.disabled || undefined}
            aria-busy={state === "loading" || undefined}
            tabIndex={item.id === stop ? 0 : -1}
            onFocus={(event) => event.target === event.currentTarget && setActive(item.id)}
            onKeyDown={(event) => onKeyDown(event, row, index)}
            onClick={() => press(row)}
            className={cn(
              "group/tree relative flex h-8 min-w-0 cursor-pointer items-center rounded-tree outline-none select-none compact:h-7 pointer-coarse:h-10",
              "transition-colors duration-fast-02",
              level > 1 && "animate-enter reduced-motion:animate-none",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
              item.disabled
                ? "cursor-not-allowed opacity-50"
                : "hover:bg-tree-background-hover active:bg-tree-background-active",
              chosen && "bg-tree-background-selected hover:bg-tree-background-selected",
            )}
            style={{ paddingInlineStart: pad }}
          >
            {Array.from({ length: level - 1 }, (_, depth) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: guides are positional
                key={depth}
                aria-hidden="true"
                className={cn(
                  "absolute inset-y-0 w-px bg-tree-guide",
                  // Leaves room for this row's own arrow, which stands on the line.
                  checkable &&
                    branch &&
                    depth === level - 2 &&
                    "[mask-image:linear-gradient(black_calc(50%-9px),transparent_0,transparent_calc(50%+9px),black_0)]",
                )}
                // Under the checkbox that controls these, or under the arrow that opens them.
                style={{ left: depth * INDENT + (checkable ? 39.5 : 15) }}
              />
            ))}
            <span
              aria-hidden="true"
              onClick={(event) => {
                if (!branch) return;
                event.stopPropagation();
                setOpen(row, !open);
              }}
              className="flex h-full w-8 shrink-0 items-center justify-center text-tree-icon"
            >
              {state === "loading" ? (
                <Spinner className="size-3.5" />
              ) : (
                branch && (
                  <span className={cn(caretMotion, "rounded-control p-0.5", open && "rotate-90")}>
                    <Icon icon={CaretRight} size={12} weight="bold" />
                  </span>
                )
              )}
            </span>
            {checkable && <TreeCheck state={check ?? false} />}
            {item.icon && (
              <Icon
                icon={item.icon}
                size="sm"
                className={cn(
                  "me-2 shrink-0",
                  chosen ? "text-tree-icon-selected" : "text-tree-icon",
                )}
              />
            )}
            <span
              className={cn(
                "min-w-0 flex-1 truncate type-body-compact-01",
                chosen ? "font-medium text-tree-text-selected" : "text-tree-text",
              )}
            >
              {highlight(
                item.label,
                query,
                "rounded-[2px] bg-tree-match-background font-semibold text-inherit",
              )}
            </span>
            {state === "failed" && (
              <span className="ms-2 flex shrink-0 items-center gap-1 pe-2 type-helper-01 text-tree-error">
                <Icon icon={WarningCircle} size={14} weight="fill" />
                {words.failed}
              </span>
            )}
            {(item.count !== undefined || item.end) && (
              <span className="flex shrink-0 items-center gap-2 ps-2 pe-2 type-helper-01 text-tree-count tabular-nums">
                {item.count === undefined ? undefined : write(item.count)}
                {item.end}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Drawn like the Checkbox, but the tree item itself carries the state for screen readers. */
function TreeCheck({ state }: { state: boolean | "mixed" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "me-2 flex size-4 shrink-0 items-center justify-center rounded-choice border text-choice-mark transition-colors duration-fast-02",
        state
          ? "border-transparent bg-choice-background-checked"
          : "border-choice-border bg-choice-background group-hover/tree:border-choice-border-hover",
      )}
    >
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5">
        {state === "mixed" ? (
          <path d="M4 8h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path
            d="M3.5 8.5l3 3 6-6.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            className={cn(
              "[stroke-dasharray:1] transition-[stroke-dashoffset] duration-moderate-01 ease-productive-enter reduced-motion:transition-none",
              state ? "[stroke-dashoffset:0]" : "[stroke-dashoffset:1]",
            )}
          />
        )}
      </svg>
    </span>
  );
}
