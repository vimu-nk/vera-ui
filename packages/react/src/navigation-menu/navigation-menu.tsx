import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { CaretDown } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn, tv } from "../lib/cn";
import { Marker } from "../lib/marker";
import { NavAnchor } from "../lib/nav-link";
import { layer } from "../lib/overlay";
import { useWords } from "../lib/use-words";
import { navigationMenuWords } from "./words";

export interface NavigationMenuLink {
  id: string;
  label: string;
  href: string;
  /** One line on what is there. */
  description?: string;
  icon?: IconComponent;
}

export interface NavigationMenuItem {
  id: string;
  label: string;
  /** For a plain link. Leave out when it opens a panel. */
  href?: string;
  /** Links in its panel, in columns with optional headings. */
  columns?: readonly { label?: string; links: readonly NavigationMenuLink[] }[];
  /** Beside the columns, such as a card for something new. */
  featured?: ReactNode;
}

export interface NavigationMenuProps {
  /** The areas, in order. Three to six fit well. */
  items: readonly NavigationMenuItem[];
  /** The `id` of the item or link people are on. */
  current?: string | null;
  /** `header` is for the App Header, `page` for anywhere else. @default "header" */
  surface?: "header" | "page";
  /** Names it for screen readers. @default "Areas" */
  label?: string;
  className?: string;
}

const styles = tv({
  slots: {
    item: [
      "relative flex h-control-md cursor-pointer select-none items-center gap-1 rounded-control px-2.5 no-underline outline-none",
      "type-body-compact-01 transition-colors duration-fast-02 ease-productive-standard focus-visible:outline-2",
    ],
    marker: "bottom-0 rounded-t-full",
  },
  variants: {
    surface: {
      header: {
        item: [
          "text-app-header-text-muted hover:bg-app-header-item-background-hover hover:text-app-header-text",
          "data-[popup-open]:bg-app-header-item-background-active data-[popup-open]:text-app-header-text",
          "data-[current]:text-app-header-text focus-visible:outline-app-header-focus",
        ],
        marker: "bg-app-header-marker",
      },
      page: {
        item: [
          "text-tabs-text hover:bg-tabs-background-hover hover:text-tabs-text-hover",
          "data-[popup-open]:bg-tabs-background-hover data-[popup-open]:text-tabs-text-hover",
          "data-[current]:font-medium data-[current]:text-tabs-text-selected focus-visible:outline-focus",
        ],
        marker: "bg-tabs-marker",
      },
    },
  },
});

const isIn = (item: NavigationMenuItem, id: string | null | undefined) =>
  item.id === id || Boolean(item.columns?.some((c) => c.links.some((link) => link.id === id)));

/**
 * The big areas of an app across the top, for apps without a side navigation. Items open panels
 * that list their pages with a line about each; moving along the bar, the panel slides and
 * resizes instead of closing. Not for phones: use the Side Navigation's panel there.
 */
export function NavigationMenu({
  items,
  current,
  surface = "header",
  label,
  className,
}: NavigationMenuProps): ReactElement {
  const words = useWords("navigationMenu", navigationMenuWords);
  const s = styles({ surface });
  return (
    <BaseNavigationMenu.Root
      aria-label={label ?? words.label}
      delay={80}
      closeDelay={160}
      className={cn("flex h-full items-center", className)}
    >
      <BaseNavigationMenu.List className="relative flex h-full items-center gap-1">
        {items.map((item) => {
          const on = isIn(item, current);
          const marks = { "data-current": on ? "" : undefined };
          return (
            <BaseNavigationMenu.Item
              key={item.id}
              value={item.id}
              data-nav-current={on || undefined}
              className="flex h-full items-center"
            >
              {item.columns ? (
                <>
                  <BaseNavigationMenu.Trigger {...marks} className={s.item()}>
                    {item.label}
                    <BaseNavigationMenu.Icon className="flex transition-[rotate] duration-moderate-01 data-[popup-open]:rotate-180 reduced-motion:transition-none">
                      <Icon icon={CaretDown} size="xs" weight="bold" />
                    </BaseNavigationMenu.Icon>
                  </BaseNavigationMenu.Trigger>
                  <BaseNavigationMenu.Content
                    className={cn(
                      "flex w-max max-w-[calc(100vw-2rem)] gap-6 p-4",
                      "transition-[opacity,translate] duration-moderate-02 ease-productive-standard",
                      "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
                      "data-[starting-style]:data-[activation-direction=left]:-translate-x-1/4 data-[starting-style]:data-[activation-direction=right]:translate-x-1/4",
                      "data-[ending-style]:data-[activation-direction=left]:translate-x-1/4 data-[ending-style]:data-[activation-direction=right]:-translate-x-1/4",
                      "reduced-motion:data-[starting-style]:translate-x-0! reduced-motion:data-[ending-style]:translate-x-0!",
                    )}
                  >
                    {item.columns.map((column, index) => (
                      <div
                        // biome-ignore lint/suspicious/noArrayIndexKey: columns never reorder
                        key={index}
                        className="w-64"
                      >
                        {column.label && (
                          <div className="px-2 pb-1 type-label-01 text-menu-group-label">
                            {column.label}
                          </div>
                        )}
                        <ul aria-label={column.label ?? item.label} className="flex flex-col">
                          {column.links.map((link) => (
                            <li key={link.id}>
                              <PanelLink link={link} current={link.id === current} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {item.featured && <div className="w-60">{item.featured}</div>}
                  </BaseNavigationMenu.Content>
                </>
              ) : (
                <BaseNavigationMenu.Link
                  render={<NavAnchor />}
                  href={item.href}
                  active={on}
                  {...marks}
                  className={s.item()}
                >
                  {item.label}
                </BaseNavigationMenu.Link>
              )}
            </BaseNavigationMenu.Item>
          );
        })}
        <Marker as="li" axis="x" watch={current} inset={10} className={s.marker()} />
      </BaseNavigationMenu.List>
      <BaseNavigationMenu.Portal>
        <BaseNavigationMenu.Positioner
          sideOffset={8}
          align="start"
          collisionPadding={16}
          className={cn(
            layer.popover,
            "h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)",
            "transition-[top,left,right,bottom] duration-moderate-02 ease-productive-standard data-[instant]:transition-none reduced-motion:transition-none",
          )}
        >
          <BaseNavigationMenu.Popup
            className={cn(
              "relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-popover border border-popover-border bg-popover-background text-popover-text shadow-overlay outline-none",
              "transition-[opacity,scale,width,height] duration-moderate-02 ease-productive-standard",
              "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
              "data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:duration-fast-02",
              "reduced-motion:transition-[opacity] reduced-motion:data-[starting-style]:scale-100 reduced-motion:data-[ending-style]:scale-100",
            )}
          >
            <BaseNavigationMenu.Viewport className="relative size-full overflow-hidden" />
          </BaseNavigationMenu.Popup>
        </BaseNavigationMenu.Positioner>
      </BaseNavigationMenu.Portal>
    </BaseNavigationMenu.Root>
  );
}

function PanelLink({ link, current }: { link: NavigationMenuLink; current: boolean }) {
  return (
    <BaseNavigationMenu.Link
      render={<NavAnchor />}
      href={link.href}
      active={current}
      closeOnClick
      className={cn(
        "flex gap-3 rounded-control p-2 no-underline outline-none transition-colors duration-fast-01",
        "hover:bg-menu-item-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
      )}
    >
      {link.icon && (
        <span
          className={cn(
            "flex h-lh shrink-0 items-center type-body-compact-01",
            current ? "text-side-nav-icon-selected" : "text-side-nav-icon",
          )}
        >
          <Icon icon={link.icon} size="md" weight={current ? "fill" : "regular"} />
        </span>
      )}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span
          className={cn(
            "type-body-compact-01 font-medium",
            current ? "text-link-primary" : "text-popover-title",
          )}
        >
          {link.label}
        </span>
        {link.description && (
          <span className="type-helper-01 text-popover-text">{link.description}</span>
        )}
      </span>
    </BaseNavigationMenu.Link>
  );
}
