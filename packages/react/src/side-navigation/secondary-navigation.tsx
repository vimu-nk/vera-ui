import { CaretDown } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useEffect } from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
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
import { NavList, type NavSection } from "./nav-list";
import { RailContext, useSideNavigation } from "./state";
import { sideNavigationWords } from "./words";

export interface SecondaryNavigationProps {
  /** The area these pages belong to, in Title Case: "Settings". */
  title: string;
  /** The pages, in sections with a heading of their own. */
  sections: readonly NavSection[];
  /** The `id` of the page people are on. */
  current?: string | null;
  /** Folds the main navigation to its rail while this one is on screen. @default true */
  foldMain?: boolean;
  /** Under the title, such as a line of help or a link back. */
  children?: ReactNode;
  className?: string;
}

/**
 * A second list of pages beside the main navigation, for one big area such as Settings or a
 * single employee's file. The main navigation folds to icons to make room and opens again when
 * people leave. On phones it is a button that opens the same list.
 */
export function SecondaryNavigation({
  title,
  sections,
  current,
  foldMain = true,
  children,
  className,
}: SecondaryNavigationProps): ReactElement {
  const words = useWords("sideNavigation", sideNavigationWords);
  const holdRail = useSideNavigation()?.holdRail;
  useEffect(() => (foldMain ? holdRail?.() : undefined), [foldMain, holdRail]);
  const page = sections.flatMap((s) => s.items).find((item) => item.id === current);

  return (
    <RailContext.Provider value={false}>
      <nav
        aria-label={title}
        className={cn(
          "hidden h-full w-52 shrink-0 flex-col border-side-nav-border border-e bg-side-nav-background md:flex",
          className,
        )}
      >
        <div className="shrink-0 px-4 pt-4 pb-1">
          <h2 className="type-heading-compact-01 text-side-nav-text">{title}</h2>
          {children}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
          <NavList sections={sections} current={current} />
        </div>
      </nav>
      <nav aria-label={title} className="p-2 md:hidden">
        <Menu>
          <MenuTrigger
            render={
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                className="justify-between"
                endIcon={<Icon icon={CaretDown} />}
              />
            }
          >
            <span className="min-w-0 truncate">
              <span className="font-normal text-side-nav-text-muted">{title}: </span>
              {page?.label ?? words.choosePage}
            </span>
          </MenuTrigger>
          <MenuContent>
            {sections.map((section) => (
              <MenuGroup key={section.id}>
                {section.label && <MenuGroupLabel>{section.label}</MenuGroupLabel>}
                {section.items.map((item) => (
                  <MenuLinkItem
                    key={item.id}
                    render={<NavAnchor />}
                    href={item.href}
                    icon={item.icon && <Icon icon={item.icon} />}
                    aria-current={item.id === current ? "page" : undefined}
                    closeOnClick
                    className="aria-[current=page]:font-medium aria-[current=page]:text-side-nav-text-selected"
                  >
                    {item.label}
                  </MenuLinkItem>
                ))}
              </MenuGroup>
            ))}
          </MenuContent>
        </Menu>
      </nav>
    </RailContext.Provider>
  );
}
