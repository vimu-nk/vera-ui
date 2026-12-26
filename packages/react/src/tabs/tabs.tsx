import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { CaretDown } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Badge } from "../badge/badge";
import { Icon, type IconComponent } from "../icon/icon";
import { cn, tv } from "../lib/cn";
import { Marker } from "../lib/marker";
import { useMediaQuery } from "../lib/media";
import { NavAnchor } from "../lib/nav-link";
import { useOverflow } from "../lib/overflow";
import { useStepMotion } from "../lib/step-motion";
import { useWords } from "../lib/use-words";
import { Menu, MenuContent, MenuItem, MenuLinkItem, MenuTrigger } from "../menu/menu";
import { tabsWords } from "./words";

export interface TabLabel {
  /** One or two words in Title Case: "Pay History". */
  label: string;
  icon?: IconComponent;
  /** How many things are inside. */
  count?: number;
  /** What the count means, for screen readers. */
  countLabel?: string;
}

export interface TabItem extends TabLabel {
  value: string;
  /** What shows when it is chosen. */
  content?: ReactNode;
  disabled?: boolean;
}

const styles = tv({
  slots: {
    tab: [
      "relative flex shrink-0 cursor-pointer select-none items-center gap-2 whitespace-nowrap bg-transparent text-tabs-text no-underline outline-none",
      "type-body-compact-01 transition-colors duration-fast-02 ease-productive-standard hover:text-tabs-text-hover",
      "before:absolute before:rounded-control before:transition-colors hover:before:bg-tabs-background-hover",
      "data-[active]:text-tabs-text-selected aria-[current=page]:text-tabs-text-selected",
      "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus rounded-control",
      "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[disabled]:hover:text-tabs-text data-[disabled]:hover:before:bg-transparent",
      "[&>*]:relative",
    ],
  },
  variants: {
    size: { md: { tab: "h-10" }, lg: { tab: "h-12" } },
    vertical: {
      true: { tab: "h-control-md w-full px-3 before:inset-0" },
      false: { tab: "px-3 before:inset-x-0 before:inset-y-1" },
    },
  },
  defaultVariants: { size: "md", vertical: false },
});

function Inside({ item, active }: { item: TabLabel; active: boolean }) {
  return (
    <>
      {item.icon && (
        <Icon
          icon={item.icon}
          size="sm"
          weight={active ? "fill" : "regular"}
          className={active ? "text-side-nav-icon-selected" : undefined}
        />
      )}
      {/* The hidden bold copy keeps the width the same when a tab is chosen. */}
      <span className="grid text-start">
        <span className={cn("col-start-1 row-start-1", active && "font-medium")}>{item.label}</span>
        <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-medium">
          {item.label}
        </span>
      </span>
      {item.count !== undefined && (
        <Badge
          count={item.count}
          showZero
          label={item.countLabel}
          tone={active ? "emphasis" : "neutral"}
        />
      )}
    </>
  );
}

const signatureOf = (items: readonly TabLabel[]) =>
  items.map((item) => `${item.label}:${item.count ?? ""}:${item.icon ? 1 : 0}`).join("|");

const moreClasses = [
  "flex h-control-md shrink-0 cursor-pointer select-none items-center gap-1 self-center rounded-control px-2 text-tabs-text outline-none",
  "type-body-compact-01 transition-colors hover:bg-tabs-background-hover hover:text-tabs-text-hover data-[popup-open]:bg-tabs-background-hover",
  "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
].join(" ");

/** The hidden copy of the row that is measured, and the frame the row must fit in. */
function Ruler({
  overflow,
  items,
  size,
}: {
  overflow: ReturnType<typeof useOverflow>;
  items: readonly TabLabel[];
  size: "md" | "lg";
}) {
  const words = useWords("tabs", tabsWords);
  const s = styles({ size });
  return (
    <div
      ref={overflow.frame}
      aria-hidden="true"
      className="pointer-events-none invisible absolute inset-x-0 top-0 h-0 overflow-hidden"
    >
      <div ref={overflow.ruler} inert className="flex w-max">
        {items.map((item) => (
          <span key={item.label} data-ruler-item="" className={s.tab()}>
            <Inside item={item} active={false} />
          </span>
        ))}
        <span data-ruler-more="" className={moreClasses}>
          {words.more} <Icon icon={CaretDown} size="xs" />
        </span>
      </div>
    </div>
  );
}

export interface TabsProps {
  /** Two or more views of the same thing. */
  items: readonly TabItem[];
  value?: string;
  /** Defaults to the first tab. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Names the tabs for screen readers: "Employee Details". */
  "aria-label": string;
  /** vertical puts the tabs down the left; phones still get a row. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** 40 or 48px tall. @default "md" */
  size?: "md" | "lg";
  /** Keeps every panel in the page, so half-filled forms are not lost. */
  keepMounted?: boolean;
  /** At the end of the row, such as an Export button. */
  end?: ReactNode;
  className?: string;
  /** Classes for each panel. @default "pt-4" */
  panelClassName?: string;
}

/**
 * Views of one thing, one at a time: an employee's Profile, Leave and Pay. The marker glides to
 * the chosen tab and the panel eases in from that side. Tabs that do not fit move into More.
 * Use Tab Navigation when each view has its own address.
 */
export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  size = "md",
  keepMounted = false,
  end,
  className,
  panelClassName = "pt-4",
  "aria-label": label,
}: TabsProps): ReactElement {
  const words = useWords("tabs", tabsWords);
  const [inner, setInner] = useState(
    defaultValue ?? items.find((item) => !item.disabled)?.value ?? "",
  );
  const current = value ?? inner;
  const index = items.findIndex((item) => item.value === current);
  const phone = useMediaQuery("(width < 42rem)");
  const vertical = orientation === "vertical" && !phone;
  const overflow = useOverflow(items.length, index, signatureOf(items));
  const s = styles({ size, vertical });

  const panels = useRef<HTMLDivElement>(null);
  const before = useRef(index);
  const play = useStepMotion(vertical ? "y" : "x");
  useLayoutEffect(() => {
    if (before.current === index) return;
    const way = index > before.current ? 1 : -1;
    before.current = index;
    const panel = panels.current?.querySelector<HTMLElement>(
      `[data-panel="${CSS.escape(current)}"]`,
    );
    play(way, panel ?? null);
  }, [index, current, play]);

  const choose = (next: string) => {
    if (value === undefined) setInner(next);
    if (next !== current) onValueChange?.(next);
  };
  const visible = vertical ? items.map((_, i) => i) : overflow.visible;

  return (
    <BaseTabs.Root
      value={current}
      onValueChange={(next) => choose(String(next))}
      orientation={vertical ? "vertical" : "horizontal"}
      className={cn(vertical ? "flex gap-6" : "min-w-0", className)}
    >
      <div
        className={cn(
          "relative flex min-w-0",
          vertical ? "w-48 shrink-0" : "border-tabs-line border-b",
        )}
      >
        <div className={cn("relative flex min-w-0", vertical ? "w-full" : "flex-1")}>
          {!vertical && <Ruler overflow={overflow} items={items} size={size} />}
          <BaseTabs.List
            aria-label={label}
            activateOnFocus
            className={cn(
              "relative flex",
              // The first label lines up with the content below, not its hover area.
              vertical ? "w-full flex-col gap-0.5 border-tabs-line border-s ps-2" : "-ms-3",
            )}
          >
            {visible.map((i) => {
              const item = items[i] as TabItem;
              const active = item.value === current;
              return (
                <BaseTabs.Tab
                  key={item.value}
                  value={item.value}
                  disabled={item.disabled}
                  data-nav-current={active || undefined}
                  className={s.tab()}
                >
                  <Inside item={item} active={active} />
                </BaseTabs.Tab>
              );
            })}
            <Marker
              axis={vertical ? "y" : "x"}
              watch={current}
              inset={vertical ? 6 : 12}
              className={cn(
                "bg-tabs-marker",
                vertical ? "-start-px rounded-e-full" : "-bottom-px rounded-t-full",
              )}
            />
          </BaseTabs.List>
          {!vertical && overflow.folded.length > 0 && (
            <Menu>
              <MenuTrigger render={<button type="button" />} className={moreClasses}>
                {words.more}
                <Icon icon={CaretDown} size="xs" weight="bold" />
              </MenuTrigger>
              <MenuContent align="end">
                {overflow.folded.map((i) => {
                  const item = items[i] as TabItem;
                  return (
                    <MenuItem
                      key={item.value}
                      disabled={item.disabled}
                      icon={item.icon && <Icon icon={item.icon} />}
                      onClick={() => choose(item.value)}
                    >
                      <FoldedLabel item={item} />
                    </MenuItem>
                  );
                })}
              </MenuContent>
            </Menu>
          )}
        </div>
        {end && !vertical && <div className="flex shrink-0 items-center gap-2 ps-2">{end}</div>}
      </div>
      <div ref={panels} className="min-w-0 flex-1">
        {items.map((item) => (
          <BaseTabs.Panel
            key={item.value}
            value={item.value}
            data-panel={item.value}
            keepMounted={keepMounted}
            className={cn(
              // The old panel goes at once, so two never stack while the new one eases in.
              "data-[ending-style]:hidden",
              "rounded-control outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              panelClassName,
              vertical && "pt-0",
            )}
          >
            {item.content}
          </BaseTabs.Panel>
        ))}
      </div>
    </BaseTabs.Root>
  );
}

function FoldedLabel({ item }: { item: TabLabel }) {
  return (
    <span className="flex items-center justify-between gap-4">
      <span className="truncate">{item.label}</span>
      {item.count !== undefined && <Badge count={item.count} showZero label={item.countLabel} />}
    </span>
  );
}

export interface TabNavigationItem extends TabLabel {
  id: string;
  href: string;
}

export interface TabNavigationProps {
  /** Pages of the same record or area. */
  items: readonly TabNavigationItem[];
  /** The `id` of the page people are on. */
  current?: string | null;
  /** Names it for screen readers: "Employee Pages". */
  "aria-label": string;
  /** 40 or 48px tall. @default "md" */
  size?: "md" | "lg";
  /** At the end of the row. */
  end?: ReactNode;
  className?: string;
}

/**
 * Looks like Tabs, but each one is a page with its own address, so people can share a link,
 * open it in a new tab and use the Back button. The content below is your router's.
 */
export function TabNavigation({
  items,
  current,
  size = "md",
  end,
  className,
  "aria-label": label,
}: TabNavigationProps): ReactElement {
  const words = useWords("tabs", tabsWords);
  const index = items.findIndex((item) => item.id === current);
  const overflow = useOverflow(items.length, index, signatureOf(items));
  const s = styles({ size });
  return (
    <nav aria-label={label} className={cn("flex min-w-0 border-tabs-line border-b", className)}>
      <div className="relative flex min-w-0 flex-1">
        <Ruler overflow={overflow} items={items} size={size} />
        <ul className="relative -ms-3 flex">
          {overflow.visible.map((i) => {
            const item = items[i] as TabNavigationItem;
            const active = item.id === current;
            return (
              <li key={item.id} data-nav-current={active || undefined}>
                <NavAnchor
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={s.tab()}
                >
                  <Inside item={item} active={active} />
                </NavAnchor>
              </li>
            );
          })}
          <Marker
            as="li"
            axis="x"
            watch={current}
            inset={12}
            className="-bottom-px rounded-t-full bg-tabs-marker"
          />
        </ul>
        {overflow.folded.length > 0 && (
          <Menu>
            <MenuTrigger render={<button type="button" />} className={moreClasses}>
              {words.more}
              <Icon icon={CaretDown} size="xs" weight="bold" />
            </MenuTrigger>
            <MenuContent align="end">
              {overflow.folded.map((i) => {
                const item = items[i] as TabNavigationItem;
                return (
                  <MenuLinkItem
                    key={item.id}
                    render={<NavAnchor />}
                    href={item.href}
                    closeOnClick
                    icon={item.icon && <Icon icon={item.icon} />}
                  >
                    <FoldedLabel item={item} />
                  </MenuLinkItem>
                );
              })}
            </MenuContent>
          </Menu>
        )}
      </div>
      {end && <div className="flex shrink-0 items-center gap-2 ps-2">{end}</div>}
    </nav>
  );
}
