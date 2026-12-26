import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { CaretRight, MagnifyingGlass } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useMemo, useRef, useState } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { Kbd } from "../kbd/kbd";
import { cn } from "../lib/cn";
import {
  layer,
  modalMotion,
  modalSurface,
  scrim,
  smooth,
  springStyle,
  useShortcut,
} from "../lib/overlay";
import { useWords } from "../lib/use-words";
import { commandPaletteWords } from "./words";

export interface CommandItem {
  /** Unique within its list. */
  id: string;
  /** What people search for and see, in Title Case: "New Shipment", "Payroll Settings". */
  label: string;
  /** Heading the item is listed under, such as Pages, Actions or Recent. */
  group?: string;
  icon?: IconComponent;
  /** A quiet note at the end: a record's status, a page's section. */
  hint?: string;
  /** Other words that should find it: "add", "create" for New Shipment. */
  keywords?: readonly string[];
  /** The item's own shortcut, shown so people learn it, for example `["mod", "n"]`. */
  shortcut?: readonly string[];
  /** What happens when chosen. The palette closes afterward. */
  onSelect?: () => void;
  /**
   * A next step instead of an action: choosing the item lists these, such as Assign To
   * listing people. Backspace in an empty search goes back.
   */
  children?: readonly CommandItem[];
}

export interface CommandPaletteProps {
  /** Everything people can search for: pages, actions, recent records. */
  items: readonly CommandItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keys that open it from anywhere. Pass `null` for none. @default ["mod", "k"] */
  shortcut?: readonly string[] | null;
  /** @default "Search pages, records and actions" */
  placeholder?: string;
  /** Called as people type, to load matching records from a server into `items`. */
  onQueryChange?: (query: string) => void;
  /** Shown when nothing matches. */
  emptyMessage?: ReactNode;
  /** Names the palette for screen readers. @default "Command Palette" */
  label?: string;
}

interface Group {
  value: string;
  items: CommandItem[];
}

function toGroups(items: readonly CommandItem[]): Group[] {
  const groups = new Map<string, CommandItem[]>();
  for (const item of items) {
    const name = item.group ?? "";
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  return [...groups].map(([value, list]) => ({ value, items: list }));
}

/** Every word typed must start a word in the label or keywords: "new sh" finds New Shipment. */
function matches(item: CommandItem, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = [item.label, ...(item.keywords ?? [])]
    .join(" ")
    .toLowerCase()
    .split(/[\s\-/]+/);
  return words.every((word) => haystack.some((part) => part.startsWith(word)));
}

/**
 * Ctrl K (⌘ K on Mac) from anywhere: search pages, records and actions and run them without
 * the mouse. Shortcuts are shown beside actions so people learn them over time.
 */
export function CommandPalette({
  items,
  open: openProp,
  onOpenChange,
  shortcut = ["mod", "k"],
  placeholder,
  onQueryChange,
  emptyMessage,
  label: given,
}: CommandPaletteProps): ReactElement {
  const words = useWords("commandPalette", commandPaletteWords);
  const label = given ?? words.label;
  const [innerOpen, setInnerOpen] = useState(false);
  const open = openProp ?? innerOpen;
  const [query, setQuery] = useState("");
  const [pages, setPages] = useState<CommandItem[]>([]);
  const highlighted = useRef<CommandItem | undefined>(undefined);
  // Enter and the item's own click can both report one choice: run it once.
  const lastRun = useRef({ id: "", at: 0 });

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInnerOpen(next);
    onOpenChange?.(next);
    if (!next) {
      setQuery("");
      setPages([]);
    }
  };

  useShortcut(shortcut ?? undefined, () => setOpen(!open));

  const current = pages.at(-1)?.children ?? items;
  const groups = useMemo(() => toGroups(current), [current]);

  const changeQuery = (value: string) => {
    setQuery(value);
    onQueryChange?.(value);
  };

  const run = (item: CommandItem | undefined) => {
    if (!item) return;
    if (lastRun.current.id === item.id && Date.now() - lastRun.current.at < 250) return;
    lastRun.current = { id: item.id, at: Date.now() };
    if (item.children?.length) {
      setPages((list) => [...list, item]);
      changeQuery("");
      return;
    }
    setOpen(false);
    item.onSelect?.();
  };

  return (
    <BaseDialog.Root open={open} onOpenChange={setOpen}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={cn(scrim, layer.dialog)} />
        <BaseDialog.Viewport
          className={cn(
            "fixed inset-0 flex items-start justify-center px-4 pt-[12vh]",
            layer.dialog,
          )}
        >
          <BaseDialog.Popup
            aria-label={label}
            style={springStyle(smooth)}
            className={cn(modalSurface, "max-h-[min(32rem,76dvh)] max-w-[40rem]", modalMotion)}
          >
            <Autocomplete.Root
              inline
              open
              items={groups}
              value={query}
              onValueChange={(value, details) => {
                if (details.reason === "input-change" || details.reason === "input-clear") {
                  changeQuery(value);
                }
              }}
              filter={(item: CommandItem, q) => matches(item, q)}
              itemToStringValue={(item: CommandItem) => item.label}
              autoHighlight="always"
              onItemHighlighted={(item) => {
                highlighted.current = item as CommandItem | undefined;
              }}
            >
              <div className="flex shrink-0 items-center gap-2 border-modal-divider border-b px-4">
                <Icon
                  icon={MagnifyingGlass}
                  size="md"
                  className="shrink-0 text-command-item-icon"
                />
                {pages.map((page) => (
                  <span
                    key={page.id}
                    className="shrink-0 rounded-control bg-layer-02 px-1.5 py-0.5 type-label-02 text-command-item-text"
                  >
                    {page.label}
                  </span>
                ))}
                <Autocomplete.Input
                  aria-label={pages.at(-1)?.label ?? label}
                  placeholder={pages.length ? words.search : (placeholder ?? words.placeholder)}
                  className={cn(
                    "h-14 min-w-0 flex-1 bg-transparent type-body-02 text-command-input-text outline-none",
                    "placeholder:text-command-placeholder",
                  )}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      run(highlighted.current);
                    } else if (event.key === "Backspace" && !query && pages.length) {
                      setPages((list) => list.slice(0, -1));
                    } else if (event.key === "Escape" && (query || pages.length)) {
                      event.preventDefault();
                      event.stopPropagation();
                      if (query) changeQuery("");
                      else setPages((list) => list.slice(0, -1));
                    }
                  }}
                />
              </div>
              <Autocomplete.Empty className="px-4 py-8 text-center type-body-01 text-command-empty empty:hidden">
                {emptyMessage ?? words.noMatches}
              </Autocomplete.Empty>
              <Autocomplete.List className="min-h-0 flex-1 scroll-py-2 overflow-y-auto overscroll-contain p-2 data-[empty]:hidden">
                {(group: Group) => (
                  <Autocomplete.Group
                    key={group.value}
                    items={group.items}
                    className="pb-1 last:pb-0"
                  >
                    {group.value && (
                      <Autocomplete.GroupLabel className="px-2 pt-2 pb-1 type-label-01 text-command-group-label">
                        {group.value}
                      </Autocomplete.GroupLabel>
                    )}
                    <Autocomplete.Collection>
                      {(item: CommandItem) => (
                        <Autocomplete.Item
                          key={item.id}
                          value={item}
                          onClick={() => run(item)}
                          className={cn(
                            "flex h-control-lg cursor-pointer select-none items-center gap-3 rounded-control px-2",
                            "type-body-compact-01 text-command-item-text outline-none",
                            "data-[highlighted]:bg-command-item-background-hover",
                          )}
                        >
                          {item.icon && (
                            <Icon
                              icon={item.icon}
                              size="sm"
                              className="shrink-0 text-command-item-icon"
                            />
                          )}
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {item.hint && (
                            <span className="shrink-0 type-helper-01 text-command-item-hint">
                              {item.hint}
                            </span>
                          )}
                          {item.shortcut && <Kbd keys={item.shortcut} tone="plain" />}
                          {item.children?.length ? (
                            <Icon
                              icon={CaretRight}
                              size="sm"
                              className="shrink-0 text-command-item-icon"
                            />
                          ) : null}
                        </Autocomplete.Item>
                      )}
                    </Autocomplete.Collection>
                  </Autocomplete.Group>
                )}
              </Autocomplete.List>
            </Autocomplete.Root>
            <div className="hidden shrink-0 items-center gap-4 border-modal-divider border-t px-4 py-2 type-helper-01 text-command-item-hint md:flex">
              <span className="flex items-center gap-1.5">
                <Kbd keys={["up"]} />
                <Kbd keys={["down"]} /> {words.move}
              </span>
              <span className="flex items-center gap-1.5">
                <Kbd keys={["enter"]} /> {words.choose}
              </span>
              {pages.length > 0 && (
                <span className="flex items-center gap-1.5">
                  <Kbd keys={["backspace"]} /> {words.back}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Kbd keys={["escape"]} /> {words.close}
              </span>
            </div>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
