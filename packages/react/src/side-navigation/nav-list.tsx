import { ArrowUpRight, CaretRight, Plus } from "@phosphor-icons/react";
import {
  type ComponentProps,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Badge } from "../badge/badge";
import { Icon, type IconComponent } from "../icon/icon";
import { Kbd } from "../kbd/kbd";
import { cn, tv } from "../lib/cn";
import { Marker } from "../lib/marker";
import { NavAnchor } from "../lib/nav-link";
import { useWords } from "../lib/use-words";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuLinkItem,
  MenuTrigger,
} from "../menu/menu";
import { Tooltip } from "../tooltip/tooltip";
import { RailContext } from "./state";
import { sideNavigationWords } from "./words";

export interface NavItem {
  id: string;
  /** In Title Case: "Purchase Orders". */
  label: string;
  /** Top-level items need one, because the rail shows icons only. */
  icon?: IconComponent;
  /**
   * Where it goes. An item with pages under it opens them on the way. Leave it out on an item
   * that only opens the items under it.
   */
  href?: string;
  /** How many things wait there. A dot stands in for it on the rail. */
  count?: number;
  /** What the count means, for screen readers: "waiting for approval". */
  countLabel?: string;
  /** danger for counts that need action. @default "neutral" */
  countTone?: "neutral" | "danger";
  /** Opens in a new tab, with an arrow. */
  external?: boolean;
  /** One level of pages under this one. */
  items?: readonly NavItem[];
  /** Opens the pages under it from the start. */
  defaultOpen?: boolean;
  /** A shortcut into the area without going there first, such as "New Employee". */
  action?: { label: string; icon?: IconComponent; onClick?: () => void; href?: string };
  /** G then this letter goes here from anywhere. Top-level items only. */
  goTo?: string;
}

export interface NavSection {
  id: string;
  /** A small heading, in Title Case. The first section often has none. */
  label?: string;
  items: readonly NavItem[];
}

export const navRow = tv({
  slots: {
    row: [
      "group/row relative flex h-control-md items-center rounded-side-nav text-side-nav-text",
      "max-md:h-control-xl transition-colors duration-fast-01 ease-productive-standard",
      "hover:bg-side-nav-item-background-hover has-[[data-row-link]:active]:bg-side-nav-item-background-active",
    ],
    link: [
      "flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-side-nav px-2 text-start text-inherit no-underline",
      "type-body-compact-01 outline-none max-md:type-body-compact-02",
      "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
    ],
    icon: "shrink-0 text-side-nav-icon",
    label: "min-w-0 flex-1 truncate transition-opacity duration-fast-02",
    end: "flex shrink-0 items-center pe-1",
    button: [
      "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-side-nav text-side-nav-icon",
      "transition-[background-color,opacity] duration-fast-02 outline-none hover:bg-side-nav-item-background-active hover:text-side-nav-text",
      "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
    ],
  },
  variants: {
    current: {
      true: {
        row: "bg-side-nav-item-background-selected text-side-nav-text-selected hover:bg-side-nav-item-background-selected",
        link: "font-medium max-md:font-medium",
        icon: "text-side-nav-icon-selected",
      },
    },
    rail: { true: { label: "opacity-0", end: "hidden" } },
    // Nested rows start on the thin line, and their text lines up with the parent's.
    nested: { true: { row: "ms-3.5", link: "ps-5" } },
  },
});

const contains = (item: NavItem, id: string | null | undefined) =>
  Boolean(item.items?.some((child) => child.id === id));

/** Every word typed must start a word in the label: "pur ord" finds Purchase Orders. */
export function matchesLabel(label: string, query: string): boolean {
  const parts = label.toLowerCase().split(/[\s\-/]+/);
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => parts.some((part) => part.startsWith(word)));
}

export function filterSections(sections: readonly NavSection[], query: string): NavSection[] {
  if (!query.trim()) return [...sections];
  return sections.flatMap((section) => {
    const items = section.items.flatMap((item) => {
      if (matchesLabel(item.label, query)) return [item];
      const inside = item.items?.filter((child) => matchesLabel(child.label, query));
      return inside?.length ? [{ ...item, items: inside }] : [];
    });
    return items.length ? [{ ...section, items }] : [];
  });
}

interface RowLinkProps extends Omit<ComponentProps<"a">, "children"> {
  item: NavItem;
  children: ReactNode;
}

function RowLink({ item, children, ...rest }: RowLinkProps) {
  const words = useWords("sideNavigation", sideNavigationWords);
  return (
    <NavAnchor
      {...rest}
      data-row-link=""
      data-nav-id={item.id}
      href={item.href}
      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {item.external && <span className="sr-only">{words.newTab}</span>}
    </NavAnchor>
  );
}

interface NavListProps {
  sections: readonly NavSection[];
  current?: string | null;
  /** Shows the letter to press beside each item, while G is waiting for it. */
  hints?: boolean;
  /** Opens every group, while filtering. */
  expandAll?: boolean;
  onNavigate?: () => void;
  /** Extra content above the sections, inside the same scrolling list. */
  children?: ReactNode;
}

/** The rows of a side navigation, with one marker shared by the whole list. */
export function NavList({
  sections,
  current,
  hints = false,
  expandAll = false,
  onNavigate,
  children,
}: NavListProps): ReactElement {
  const rail = useContext(RailContext);
  const base = useId();
  const [open, setOpen] = useState<Record<string, boolean>>({});

  // Going to a group, or to a page inside a closed one, opens it.
  useEffect(() => {
    const group = sections
      .flatMap((s) => s.items)
      .find((item) => item.items?.length && (item.id === current || contains(item, current)));
    if (group) setOpen((before) => ({ ...before, [group.id]: true }));
  }, [current, sections]);

  // In a long list the current page may be out of sight, after a search for example.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!current) return;
    const row = root.current?.querySelector(`[data-nav-id="${CSS.escape(current)}"]`);
    const list = root.current?.parentElement;
    if (!row || !list) return;
    // A group that has just opened needs its full height first.
    const timer = setTimeout(() => {
      const at = row.getBoundingClientRect();
      const box = list.getBoundingClientRect();
      if (at.top < box.top || at.bottom > box.bottom)
        list.scrollTo({ top: list.scrollTop + at.top - box.top - box.height / 3 });
    }, 200);
    return () => clearTimeout(timer);
  }, [current]);

  // A list without any icons, such as Settings pages, starts at the edge.
  const icons = sections.some((s) => s.items.some((item) => item.icon));

  const isOpen = (item: NavItem) =>
    expandAll ||
    (open[item.id] ?? (item.defaultOpen || item.id === current || contains(item, current)));

  return (
    <div ref={root} className="relative px-2 py-2">
      {children}
      {sections.map((section, index) => (
        <div key={section.id} className={index > 0 || children ? "mt-3" : undefined}>
          {section.label && (
            <div
              id={`${base}-${section.id}`}
              className={cn(
                "relative flex h-7 items-center overflow-hidden px-2 type-label-01 text-side-nav-section-label transition-[height] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
                "after:absolute after:inset-x-1 after:h-px after:bg-side-nav-divider after:opacity-0 after:transition-opacity",
                rail && "h-3 after:opacity-100",
              )}
            >
              <span className={cn("truncate transition-opacity", rail && "opacity-0")}>
                {section.label}
              </span>
            </div>
          )}
          <ul
            aria-labelledby={section.label ? `${base}-${section.id}` : undefined}
            className="flex flex-col gap-0.5"
          >
            {section.items.map((item) => (
              <TopItem
                key={item.id}
                item={item}
                current={current}
                rail={rail}
                icons={icons}
                hint={hints ? item.goTo : undefined}
                open={isOpen(item)}
                onToggle={() => setOpen((before) => ({ ...before, [item.id]: !isOpen(item) }))}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </div>
      ))}
      <Marker axis="y" watch={current} hug inset={6} className="rounded-full bg-side-nav-marker" />
    </div>
  );
}

interface TopItemProps {
  item: NavItem;
  current?: string | null;
  rail: boolean;
  icons: boolean;
  hint?: string;
  open: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}

function TopItem({ item, current, rail, icons, hint, open, onToggle, onNavigate }: TopItemProps) {
  const words = useWords("sideNavigation", sideNavigationWords);
  const listId = useId();
  const group = Boolean(item.items?.length);
  const inside = contains(item, current);
  // A closed group stands in for the current page inside it.
  const marked = item.id === current || (inside && (rail || !open));
  const styles = navRow({ current: marked, rail });

  const content = (
    <>
      <span className={cn("relative flex shrink-0", !icons && "hidden")}>
        {item.icon ? (
          <Icon
            icon={item.icon}
            size="sm"
            weight={marked ? "fill" : "regular"}
            className={styles.icon()}
          />
        ) : (
          icons && <span className="size-icon-sm" />
        )}
        {rail && Boolean(item.count) && (
          <span
            className={cn(
              "absolute -top-1 -right-1 size-2 rounded-full ring-2 ring-side-nav-background",
              item.countTone === "danger" ? "bg-badge-danger-background" : "bg-side-nav-marker",
            )}
          />
        )}
        {rail && hint && (
          <Kbd
            keys={[hint]}
            aria-hidden="true"
            className="absolute -top-0.5 -left-0.5 animate-pop reduced-motion:animate-none"
          />
        )}
      </span>
      <span className={styles.label()}>{item.label}</span>
      {rail && Boolean(item.count) && <span className="sr-only">{countText(item)}</span>}
    </>
  );

  const shared = {
    className: styles.link(),
    "aria-keyshortcuts": item.goTo ? `g ${item.goTo}` : undefined,
  };

  if (rail && group) {
    return (
      <li>
        <div className={styles.row()} data-nav-current={marked || undefined}>
          <Menu>
            <Tooltip content={item.label} side="right">
              <MenuTrigger
                render={<button type="button" />}
                {...shared}
                data-row-link=""
                data-nav-id={item.id}
              >
                {content}
              </MenuTrigger>
            </Tooltip>
            <MenuContent side="right" align="start" sideOffset={12} sheetOnPhone={false}>
              <MenuGroup>
                <MenuGroupLabel>{item.label}</MenuGroupLabel>
                {item.href && (
                  <MenuLinkItem
                    render={<NavAnchor />}
                    href={item.href}
                    aria-current={item.id === current ? "page" : undefined}
                    closeOnClick
                    onClick={onNavigate}
                  >
                    {words.overview}
                  </MenuLinkItem>
                )}
                {item.items?.map((child) => (
                  <MenuLinkItem
                    key={child.id}
                    render={<NavAnchor />}
                    href={child.href}
                    aria-current={child.id === current ? "page" : undefined}
                    closeOnClick
                    onClick={onNavigate}
                    className="aria-[current=page]:font-medium aria-[current=page]:text-side-nav-text-selected"
                  >
                    {child.label}
                  </MenuLinkItem>
                ))}
              </MenuGroup>
            </MenuContent>
          </Menu>
        </div>
      </li>
    );
  }

  const link = item.href ? (
    <RowLink
      item={item}
      {...shared}
      aria-current={item.id === current ? "page" : undefined}
      onClick={() => {
        // The first click goes there. On the page itself, the next one folds the group.
        if (group && (!open || item.id === current)) onToggle();
        onNavigate?.();
      }}
    >
      {content}
    </RowLink>
  ) : (
    <button
      type="button"
      {...shared}
      data-row-link=""
      data-nav-id={item.id}
      aria-expanded={group ? open : undefined}
      aria-controls={group ? listId : undefined}
      onClick={onToggle}
    >
      {content}
    </button>
  );

  return (
    <li>
      <div className={styles.row()} data-nav-current={marked || undefined}>
        <Tooltip
          content={item.label}
          shortcut={item.goTo ? ["g", item.goTo] : undefined}
          side="right"
          disabled={!rail}
        >
          {link}
        </Tooltip>
        <span className={styles.end()}>
          <RowEnd item={item} hint={hint} />
          {group &&
            (item.href ? (
              <button
                type="button"
                className={styles.button()}
                aria-expanded={open}
                aria-controls={listId}
                aria-label={open ? words.hidePages(item.label) : words.showPages(item.label)}
                onClick={onToggle}
              >
                <Caret open={open} />
              </button>
            ) : (
              <span className="pointer-events-none flex size-6 items-center justify-center text-side-nav-icon">
                <Caret open={open} />
              </span>
            ))}
        </span>
      </div>
      {group && !rail && (
        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <ul
            id={listId}
            aria-label={item.label}
            inert={!open}
            className={cn(
              "relative flex min-h-0 flex-col gap-0.5 overflow-hidden",
              // A thin line under the parent's icon ties the pages to it. It stays on top of the rows.
              "after:pointer-events-none after:absolute after:inset-y-1 after:start-[15px] after:w-px after:bg-side-nav-divider",
            )}
          >
            {item.items?.map((child, index) => (
              <ChildItem
                key={child.id}
                item={child}
                first={index === 0}
                current={open && child.id === current}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

function ChildItem({
  item,
  first,
  current,
  onNavigate,
}: {
  item: NavItem;
  first: boolean;
  current: boolean;
  onNavigate?: () => void;
}) {
  const styles = navRow({ current, nested: true });
  return (
    <li className={first ? "pt-0.5" : undefined}>
      <div className={styles.row()} data-nav-current={current || undefined}>
        <RowLink
          item={item}
          className={styles.link()}
          aria-current={current ? "page" : undefined}
          onClick={onNavigate}
        >
          <span className={styles.label()}>{item.label}</span>
        </RowLink>
        <span className={styles.end()}>
          <RowEnd item={item} />
        </span>
      </div>
    </li>
  );
}

function Caret({ open }: { open: boolean }) {
  return (
    <Icon
      icon={CaretRight}
      size="xs"
      weight="bold"
      className={cn(
        "transition-[rotate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
        open && "rotate-90",
      )}
    />
  );
}

const countText = (item: NavItem) =>
  item.count ? `, ${item.count}${item.countLabel ? ` ${item.countLabel}` : ""}` : "";

/** The end of a row: its count, and the quick action that takes its place on hover. */
function RowEnd({ item, hint }: { item: NavItem; hint?: string }) {
  const { action } = item;
  const button = navRow().button({
    class: [
      "absolute inset-0 m-auto opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100",
      "pointer-coarse:static pointer-coarse:m-0 pointer-coarse:opacity-100",
    ],
  });
  const inside = action && <Icon icon={action.icon ?? Plus} size="sm" />;
  const run = (event: MouseEvent) => {
    event.stopPropagation();
    action?.onClick?.();
  };
  if (hint) {
    return (
      <Kbd
        keys={[hint]}
        aria-hidden="true"
        className="me-1 animate-pop reduced-motion:animate-none"
      />
    );
  }
  const hasCount = Boolean(item.count);
  if (!action && !hasCount && !item.external) return null;
  return (
    <span className="relative flex h-6 min-w-6 items-center justify-center pointer-coarse:gap-1">
      {hasCount && (
        <span
          className={cn(
            "flex transition-opacity duration-fast-02",
            action &&
              "pointer-fine:group-hover/row:opacity-0 pointer-fine:group-focus-within/row:opacity-0",
          )}
        >
          <Badge count={item.count} tone={item.countTone} label={item.countLabel} />
        </span>
      )}
      {item.external && !hasCount && (
        <Icon icon={ArrowUpRight} size="xs" weight="bold" className="text-side-nav-icon" />
      )}
      {action && (
        <Tooltip content={action.label} side="right">
          {action.href ? (
            <NavAnchor
              href={action.href}
              aria-label={action.label}
              className={button}
              onClick={run}
            >
              {inside}
            </NavAnchor>
          ) : (
            <button type="button" aria-label={action.label} className={button} onClick={run}>
              {inside}
            </button>
          )}
        </Tooltip>
      )}
    </span>
  );
}
