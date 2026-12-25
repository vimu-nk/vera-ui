import { type ReactElement, useState } from "react";
import { Dialog, DialogContent } from "../dialog/dialog";
import { Kbd } from "../kbd/kbd";
import { useShortcut } from "../lib/overlay";
import { SearchInput } from "../search-input/search-input";

export interface ShortcutGroup {
  /** In Title Case: General, Navigation, Tables. */
  title: string;
  /** What each one does, in Title Case, and its keys. */
  shortcuts: readonly { label: string; keys: readonly string[] }[];
}

export interface KeyboardShortcutsProps {
  /** Every shortcut the app supports, grouped. */
  groups: readonly ShortcutGroup[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keys that open the list from anywhere (not while typing). Pass `null` for none. @default ["?"] */
  shortcut?: readonly string[] | null;
}

/**
 * Press ? anywhere to see every keyboard shortcut, grouped, with a filter. Helps people who
 * use the app all day find the fast way to do things.
 */
export function KeyboardShortcuts({
  groups,
  open: openProp,
  onOpenChange,
  shortcut = ["?"],
}: KeyboardShortcutsProps): ReactElement {
  const [innerOpen, setInnerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const open = openProp ?? innerOpen;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInnerOpen(next);
    onOpenChange?.(next);
    if (!next) setQuery("");
  };
  useShortcut(shortcut ?? undefined, () => setOpen(true), !open);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = groups
    .map((group) => ({
      ...group,
      shortcuts: group.shortcuts.filter((item) =>
        words.every((word) => `${group.title} ${item.label}`.toLowerCase().includes(word)),
      ),
    }))
    .filter((group) => group.shortcuts.length > 0);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent title="Keyboard Shortcuts" size="lg">
        <SearchInput
          aria-label="Filter Shortcuts"
          placeholder="Filter shortcuts"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="mb-5"
        />
        {shown.length === 0 ? (
          <p className="py-6 text-center type-body-01 text-modal-text">
            No shortcuts match “{query}”.
          </p>
        ) : (
          <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
            {shown.map((group) => (
              <section key={group.title} aria-label={group.title}>
                <h3 className="mb-2 type-heading-compact-01 text-modal-title">{group.title}</h3>
                <dl className="flex flex-col">
                  {group.shortcuts.map((item) => (
                    <div
                      key={item.label}
                      className="flex min-h-9 items-center justify-between gap-4 border-modal-divider border-b last:border-b-0"
                    >
                      <dt className="type-body-compact-01 text-modal-title">{item.label}</dt>
                      <dd>
                        <Kbd keys={item.keys} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
