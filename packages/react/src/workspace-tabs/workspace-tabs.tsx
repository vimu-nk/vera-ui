import { CaretDown, Plus, X } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  useEffect,
  useRef,
  useState,
} from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { Marker } from "../lib/marker";
import { NavAnchor } from "../lib/nav-link";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "../menu/menu";
import { Tooltip } from "../tooltip/tooltip";
import { UnsavedChangesDialog } from "../unsaved-changes/unsaved-changes";
import { workspaceTabsWords } from "./words";

export interface WorkspaceTab {
  id: string;
  /** What is open: "Invoice 2087". */
  label: string;
  /** Its address. Without one, `onSelect` does the work. */
  href?: string;
  icon?: IconComponent;
  /** Has edits that are not saved: shows a dot, and closing asks first. */
  dirty?: boolean;
  /** Always open, without a close button, such as a list or a home page. */
  fixed?: boolean;
}

export interface WorkspaceTabsProps {
  /** What is open, in order. */
  tabs: readonly WorkspaceTab[];
  /** The `id` of the one on screen. */
  current?: string | null;
  /** Called when one is chosen. Needed for tabs without `href`. */
  onSelect?: (id: string) => void;
  /**
   * Called with the tabs to close, and the one to show next when the one on screen closes.
   * Unsaved ones have already been asked about.
   */
  onClose: (ids: string[], next: string | null) => void;
  /** Adds a + at the end. */
  onNew?: () => void;
  /** What the + does, in Title Case. @default "New Tab" */
  newLabel?: string;
  /** Names the row for screen readers. @default "Open Records" */
  label?: string;
  className?: string;
}

/**
 * Keeps several records open at once, like browser tabs inside the app, so people can answer a
 * call about one order without losing the invoice they were editing. Close with ✕, a middle
 * click or Delete. Unsaved work shows a dot and is asked about first.
 */
export function WorkspaceTabs({
  tabs,
  current,
  onSelect,
  onClose,
  onNew,
  newLabel,
  label,
  className,
}: WorkspaceTabsProps): ReactElement {
  const words = useWords("workspaceTabs", workspaceTabsWords);
  const strip = useRef<HTMLDivElement>(null);
  const [asking, setAsking] = useState<string[] | null>(null);
  const refocus = useRef<string | null>(null);

  // The tab on screen is always in view. Only the row scrolls, never the page around it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the tab or the list changes
  useEffect(() => {
    const row = strip.current;
    const current = row?.querySelector<HTMLElement>('[data-nav-current="true"]');
    if (row && current) {
      const box = row.getBoundingClientRect();
      const tab = current.getBoundingClientRect();
      if (tab.left < box.left) row.scrollLeft -= box.left - tab.left;
      else if (tab.right > box.right) row.scrollLeft += tab.right - box.right;
    }
    if (refocus.current) {
      strip.current
        ?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(refocus.current)}"] [data-tab-link]`)
        ?.focus();
      refocus.current = null;
    }
  }, [current, tabs]);

  const close = (ids: string[]) => {
    const left = tabs.filter((tab) => !ids.includes(tab.id));
    const index = tabs.findIndex((tab) => tab.id === current);
    // The neighbor on the right takes over, or the one on the left at the end.
    const next = ids.includes(current ?? "")
      ? (tabs.slice(index + 1).find((tab) => !ids.includes(tab.id)) ??
        tabs
          .slice(0, index)
          .reverse()
          .find((tab) => !ids.includes(tab.id)) ??
        null)
      : null;
    announce(
      ids.length === 1
        ? words.closed(tabs.find((tab) => tab.id === ids[0])?.label ?? "")
        : words.closedMany(ids.length, left.length),
    );
    onClose(ids, next?.id ?? null);
  };

  const request = (ids: string[]) => {
    if (!ids.length) return;
    if (tabs.some((tab) => tab.dirty && ids.includes(tab.id))) setAsking(ids);
    else close(ids);
  };

  const closable = (list: readonly WorkspaceTab[]) =>
    list.filter((tab) => !tab.fixed).map((tab) => tab.id);

  const onKeyDown = (event: KeyboardEvent, tab: WorkspaceTab, index: number) => {
    if (event.key === "Delete" && !tab.fixed) {
      event.preventDefault();
      refocus.current = (tabs[index + 1] ?? tabs[index - 1])?.id ?? null;
      request([tab.id]);
      return;
    }
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const links = [...(strip.current?.querySelectorAll<HTMLElement>("[data-tab-link]") ?? [])];
    links[(index + step + links.length) % links.length]?.focus();
  };

  return (
    <div
      className={cn(
        "relative flex h-10 min-w-0 items-stretch bg-workspace-tab-bar",
        "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-workspace-tab-border",
        className,
      )}
    >
      <nav aria-label={label ?? words.label} className="flex min-w-0">
        <div
          ref={strip}
          className="relative flex min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
        >
          <ul className="flex min-w-0">
            {tabs.map((tab, index) => {
              const on = tab.id === current;
              const others = closable(tabs.filter((other) => other.id !== tab.id));
              const link = cn(
                "flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 bg-transparent ps-3 text-inherit no-underline outline-none",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                tab.fixed ? "pe-3" : "pe-1",
              );
              const inside = (
                <>
                  {tab.icon && (
                    <Icon
                      icon={tab.icon}
                      size="sm"
                      className={cn(
                        "shrink-0",
                        on ? "text-side-nav-icon-selected" : "text-workspace-tab-icon",
                      )}
                    />
                  )}
                  <span className="min-w-0 flex-1 truncate text-start">{tab.label}</span>
                  {tab.dirty && <span className="sr-only">{words.notSaved}</span>}
                </>
              );
              const shared = {
                "data-tab-link": "",
                className: link,
                onKeyDown: (event: KeyboardEvent) => onKeyDown(event, tab, index),
              };
              return (
                <ContextMenu key={tab.id}>
                  <ContextMenuTrigger
                    render={<li />}
                    data-tab={tab.id}
                    data-nav-current={on || undefined}
                    onMouseDown={(event: MouseEvent) => {
                      // Stops the browser's scroll mode on a middle click.
                      if (event.button === 1) event.preventDefault();
                    }}
                    onAuxClick={(event: MouseEvent) => {
                      if (event.button !== 1 || tab.fixed) return;
                      event.preventDefault();
                      request([tab.id]);
                    }}
                    className={cn(
                      "group/tab relative flex min-w-38 max-w-56 shrink items-center type-body-compact-01 transition-colors duration-fast-02",
                      tab.fixed && "min-w-fit",
                      "border-workspace-tab-border border-e",
                      on
                        ? "z-1 bg-workspace-tab-background-selected font-medium text-workspace-tab-text-selected"
                        : "text-workspace-tab-text hover:bg-workspace-tab-background-hover hover:text-workspace-tab-text-selected",
                    )}
                  >
                    {tab.href ? (
                      <NavAnchor
                        {...shared}
                        href={tab.href}
                        {...hint(tab.label, { whenCut: true })}
                        aria-current={on ? "page" : undefined}
                        onClick={() => onSelect?.(tab.id)}
                      >
                        {inside}
                      </NavAnchor>
                    ) : (
                      <button
                        type="button"
                        {...shared}
                        {...hint(tab.label, { whenCut: true })}
                        aria-current={on ? "page" : undefined}
                        onClick={() => onSelect?.(tab.id)}
                      >
                        {inside}
                      </button>
                    )}
                    {!tab.fixed && (
                      <span className="relative me-1.5 flex size-6 shrink-0 items-center justify-center">
                        {tab.dirty && (
                          <span
                            aria-hidden="true"
                            className="absolute size-2 rounded-full bg-workspace-tab-unsaved transition-opacity group-focus-within/tab:opacity-0 group-hover/tab:opacity-0"
                          />
                        )}
                        <button
                          type="button"
                          aria-label={words.closeTab(tab.label)}
                          onClick={() => request([tab.id])}
                          className={cn(
                            "flex size-6 cursor-pointer items-center justify-center rounded-control text-workspace-tab-icon outline-none transition-[background-color,opacity] duration-fast-02",
                            "hover:bg-side-nav-item-background-active hover:text-workspace-tab-text-selected",
                            "focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
                            "group-focus-within/tab:opacity-100 group-hover/tab:opacity-100",
                            (!on || tab.dirty) && "opacity-0",
                            !tab.dirty && "pointer-coarse:opacity-100",
                          )}
                        >
                          <Icon icon={X} size="xs" weight="bold" />
                        </button>
                      </span>
                    )}
                  </ContextMenuTrigger>
                  <ContextMenuContent>
                    <MenuItem disabled={tab.fixed} onClick={() => request([tab.id])}>
                      {words.close}
                    </MenuItem>
                    <MenuItem disabled={!others.length} onClick={() => request(others)}>
                      {words.closeOthers}
                    </MenuItem>
                    <MenuItem onClick={() => request(closable(tabs))}>{words.closeAll}</MenuItem>
                  </ContextMenuContent>
                </ContextMenu>
              );
            })}
          </ul>
          <Marker axis="x" watch={current} className="top-0 z-2 h-0.5 bg-workspace-tab-marker" />
        </div>
      </nav>
      <div className="flex shrink-0 items-center gap-0.5 px-1">
        {onNew && (
          <IconButton icon={Plus} label={newLabel ?? words.new} size="sm" onClick={onNew} />
        )}
        {tabs.length > 1 && (
          <Menu>
            <Tooltip content={words.allOpen}>
              <MenuTrigger
                render={<button type="button" />}
                aria-label={words.allOpenCount(tabs.length)}
                className={cn(
                  "flex h-6 cursor-pointer items-center gap-1 rounded-control px-1.5 type-label-01 text-workspace-tab-text tabular-nums outline-none",
                  "hover:bg-workspace-tab-background-hover data-[popup-open]:bg-workspace-tab-background-hover",
                  "focus-visible:outline-2 focus-visible:outline-focus",
                )}
              >
                {tabs.length}
                <Icon icon={CaretDown} size="xs" weight="bold" />
              </MenuTrigger>
            </Tooltip>
            <MenuContent align="end">
              {tabs.map((tab) => (
                <MenuItem
                  key={tab.id}
                  icon={tab.icon && <Icon icon={tab.icon} />}
                  aria-current={tab.id === current ? "page" : undefined}
                  className="aria-[current=page]:font-medium aria-[current=page]:text-side-nav-text-selected"
                  onClick={() =>
                    // The tab's own link does the work, so the router sees a normal click.
                    strip.current
                      ?.querySelector<HTMLElement>(
                        `[data-tab="${CSS.escape(tab.id)}"] [data-tab-link]`,
                      )
                      ?.click()
                  }
                >
                  <span className="flex items-center justify-between gap-4">
                    <span className="truncate">{tab.label}</span>
                    {tab.dirty && (
                      <>
                        <span
                          aria-hidden="true"
                          className="size-2 shrink-0 rounded-full bg-workspace-tab-unsaved"
                        />
                        <span className="sr-only">{words.notSaved}</span>
                      </>
                    )}
                  </span>
                </MenuItem>
              ))}
              <MenuSeparator />
              <MenuItem onClick={() => request(closable(tabs))}>{words.closeAll}</MenuItem>
            </MenuContent>
          </Menu>
        )}
      </div>
      <UnsavedChangesDialog
        open={asking !== null}
        onKeepEditing={() => {
          refocus.current = null;
          setAsking(null);
        }}
        onDiscard={() => {
          if (asking) close(asking);
          setAsking(null);
        }}
      />
    </div>
  );
}
