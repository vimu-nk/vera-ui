import { CaretDown, CaretLeft, CaretRight, DotsThree } from "@phosphor-icons/react";
import { type ComponentProps, Fragment, type ReactElement } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { NavAnchor } from "../lib/nav-link";
import { useWords } from "../lib/use-words";
import { Menu, MenuContent, MenuItem, MenuLinkItem, MenuTrigger } from "../menu/menu";
import { breadcrumbsWords } from "./words";

export interface BreadcrumbItem {
  /** The page or record's name. */
  label: string;
  /** Leave out on the last item, the page people are on. */
  href?: string;
  /**
   * In place of `href`, for a level without an address of its own, such as a folder in a dialog.
   * It looks like the links and is a button.
   */
  onClick?: () => void;
  /** For the first item, such as a house. The label is still read out. */
  icon?: IconComponent;
  /**
   * The other places at this level: other departments, other sites. A small arrow opens the
   * list, so people move sideways without going up first.
   */
  siblings?: readonly { label: string; href: string }[];
}

export interface BreadcrumbsProps {
  /** From the top level to the current page. */
  items: readonly BreadcrumbItem[];
  /** With more than this, the middle ones fold into a menu. @default 4 */
  max?: number;
  /** Names it for screen readers. @default "Breadcrumbs" */
  label?: string;
  className?: string;
}

const crumb = [
  "flex h-6 min-w-0 cursor-pointer items-center rounded-control px-1 text-crumb-text no-underline outline-none",
  "transition-colors duration-fast-02 hover:bg-crumb-background-hover hover:text-crumb-text-hover",
  "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
].join(" ");

/** A link, or a button for a level that has no address. */
function Way({
  item,
  ...rest
}: { item: BreadcrumbItem } & Pick<
  ComponentProps<"a">,
  "aria-label" | "className" | "children"
>): ReactElement {
  return item.href ? (
    <NavAnchor href={item.href} {...rest} />
  ) : (
    <button type="button" onClick={item.onClick} {...rest} />
  );
}

/**
 * Where this page sits, and the way back up. Each level can also open its neighbors, to move
 * from one department or site straight to another. Phones show one link back to the level above.
 */
export function Breadcrumbs({
  items,
  max = 4,
  label,
  className,
}: BreadcrumbsProps): ReactElement | null {
  const words = useWords("breadcrumbs", breadcrumbsWords);
  const last = items.length - 1;
  if (last < 0) return null;
  const above = items[last - 1];
  const parent = above?.href || above?.onClick ? above : undefined;
  // Keeps the first and as many of the last as fit; the middle goes into the menu.
  const keep = Math.max(2, max) - 1;
  const folded = items.length > max ? items.slice(1, items.length - keep + 1) : [];
  const shown = folded.length ? items.slice(items.length - keep + 1) : items.slice(1);
  const first = items[0] as BreadcrumbItem;

  return (
    <nav
      aria-label={label ?? words.label}
      className={cn("min-w-0 type-body-compact-01", className)}
    >
      {parent && (
        <Way
          item={parent}
          aria-label={words.backTo(parent.label)}
          className={cn(
            crumb,
            "-ms-1 h-control-lg w-fit max-w-[calc(100%+0.25rem)] gap-1 pe-2 md:hidden",
          )}
        >
          <Icon icon={CaretLeft} size="sm" className="shrink-0" />
          <span className="truncate">{parent.label}</span>
        </Way>
      )}
      <ol className={cn("-ms-1 flex min-w-0 items-center gap-0.5", parent && "max-md:hidden")}>
        <Crumb item={first} current={last === 0} />
        {folded.length > 0 && (
          <li className="flex shrink-0 items-center gap-0.5">
            <Separator />
            <Menu>
              <MenuTrigger
                render={<button type="button" />}
                aria-label={words.showMore(folded.length)}
                className={cn(crumb, "data-[popup-open]:bg-crumb-background-hover")}
              >
                <Icon icon={DotsThree} size="sm" weight="bold" />
              </MenuTrigger>
              <MenuContent>
                {folded.map((item) =>
                  item.href ? (
                    <MenuLinkItem key={item.label} render={<NavAnchor />} href={item.href}>
                      {item.label}
                    </MenuLinkItem>
                  ) : (
                    <MenuItem key={item.label} onClick={item.onClick} disabled={!item.onClick}>
                      {item.label}
                    </MenuItem>
                  ),
                )}
              </MenuContent>
            </Menu>
          </li>
        )}
        {shown.map((item, index) => (
          <Fragment key={`${item.label}-${item.href ?? index}`}>
            <Crumb item={item} current={index === shown.length - 1} separator />
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

function Separator() {
  return <Icon icon={CaretRight} size="xs" className="shrink-0 text-crumb-separator opacity-70" />;
}

function Crumb({
  item,
  current,
  separator = false,
}: {
  item: BreadcrumbItem;
  current: boolean;
  separator?: boolean;
}) {
  const words = useWords("breadcrumbs", breadcrumbsWords);
  const inside = item.icon ? (
    <>
      <Icon icon={item.icon} size="sm" />
      <span className="sr-only">{item.label}</span>
    </>
  ) : (
    <span className="truncate">{item.label}</span>
  );
  return (
    <li className={cn("flex min-w-0 items-center gap-0.5", current ? "shrink" : "shrink-[2]")}>
      {separator && <Separator />}
      <span className="group/crumb flex min-w-0 items-center">
        {current || !(item.href || item.onClick) ? (
          <span
            aria-current={current ? "page" : undefined}
            {...hint(item.label, { whenCut: true })}
            className={cn(
              "flex h-6 min-w-0 items-center px-1",
              current ? "font-medium text-crumb-text-current" : "text-crumb-text",
            )}
          >
            {inside}
          </span>
        ) : (
          <Way
            item={item}
            {...hint(item.label, { whenCut: true })}
            className={cn(crumb, "max-w-48")}
          >
            {inside}
          </Way>
        )}
        {item.siblings?.length ? (
          <Menu>
            <MenuTrigger
              render={<button type="button" />}
              aria-label={words.othersBeside(item.label)}
              className={cn(
                crumb,
                "px-0.5 text-crumb-separator data-[popup-open]:bg-crumb-background-hover data-[popup-open]:[&_svg]:rotate-180",
              )}
            >
              <Icon
                icon={CaretDown}
                size="xs"
                weight="bold"
                className="transition-[rotate] duration-moderate-01 reduced-motion:transition-none"
              />
            </MenuTrigger>
            <MenuContent>
              {item.siblings.map((sibling) => {
                const on = sibling.label === item.label;
                return (
                  <MenuLinkItem
                    key={sibling.href}
                    render={<NavAnchor />}
                    href={sibling.href}
                    aria-current={on ? "true" : undefined}
                    className={cn(on && "font-medium text-side-nav-text-selected")}
                  >
                    {sibling.label}
                  </MenuLinkItem>
                );
              })}
            </MenuContent>
          </Menu>
        ) : null}
      </span>
    </li>
  );
}
