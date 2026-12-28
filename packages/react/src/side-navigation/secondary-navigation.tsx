import { CaretDown, CaretRight, SidebarSimple } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { useMediaQuery } from "../lib/media";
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
import { PhonePanel } from "./phone-panel";
import { RailContext, useSideNavigation } from "./state";
import { sideNavigationWords } from "./words";

export interface SecondaryNavigationProps {
  /** The area these pages belong to, in Title Case: "Settings". */
  title: string;
  /**
   * The pages, in sections with a heading of their own. Leave it out to fill the panel with
   * `children`: a Tree of folders, or a list with an Add button above it.
   */
  sections?: readonly NavSection[];
  /** The `id` of the page people are on. When it changes, the panel on phones closes. */
  current?: string | null;
  /** Folds the main navigation to its rail while this one is on screen. @default true */
  foldMain?: boolean;
  /** Adds a button that folds this panel to a rail. */
  collapsible?: boolean;
  /** Starts folded. */
  defaultCollapsed?: boolean;
  /** Called when people fold or open it, for example to remember that. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** What the rail shows, such as a few Icon Buttons. With `sections` it is their icons. */
  rail?: ReactNode;
  /**
   * Under the title, such as a line of help or a link back. Without `sections` it is the whole
   * content, and scrolls.
   */
  children?: ReactNode;
  className?: string;
}

/**
 * A second list of pages beside the main navigation, for one big area such as Settings or a
 * single employee's file. The main navigation folds to icons to make room and opens again when
 * people leave. It can hold something else than pages too, and be folded itself. Inside an App
 * Shell it stays in view while the page scrolls. On phones it is a button that opens the same.
 */
export function SecondaryNavigation({
  title,
  sections,
  current,
  foldMain = true,
  collapsible = false,
  defaultCollapsed = false,
  onCollapsedChange,
  rail,
  children,
  className,
}: SecondaryNavigationProps): ReactElement {
  const words = useWords("sideNavigation", sideNavigationWords);
  const holdRail = useSideNavigation()?.holdRail;
  useEffect(() => (foldMain ? holdRail?.() : undefined), [foldMain, holdRail]);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const folded = collapsible && collapsed;
  const phone = useMediaQuery("(width < 42rem)");
  const [phoneOpen, setPhoneOpen] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the page changes
  useEffect(() => setPhoneOpen(false), [current]);
  const page = sections?.flatMap((s) => s.items).find((item) => item.id === current);

  const list = (
    <nav
      aria-label={title}
      data-state={folded ? "rail" : "open"}
      className={cn(
        "hidden w-52 shrink-0 flex-col border-side-nav-border border-e bg-side-nav-background md:flex",
        // Beside the page, inside what scrolls, it stays in view. In the frame it fills the height.
        "sticky top-0 h-(--vera-shell-height,100%)",
        "transition-[width] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
        className,
        folded && "w-layout-nav-width-collapsed",
      )}
    >
      <div
        className={cn(
          "flex shrink-0 items-start gap-1 pt-4 pb-1",
          folded ? "justify-center" : collapsible ? "ps-4 pe-2" : "px-4",
        )}
      >
        <div hidden={folded} className="min-w-0 flex-1">
          <h2 className="type-heading-compact-01 text-side-nav-text">{title}</h2>
          {sections && children}
        </div>
        {collapsible && (
          <IconButton
            icon={SidebarSimple}
            label={folded ? words.open(title) : words.fold(title)}
            size="sm"
            className="-mt-1"
            onClick={() => {
              setCollapsed(!folded);
              onCollapsedChange?.(!folded);
            }}
          />
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]">
        {folded && rail && <div className="flex flex-col items-center gap-1 py-1">{rail}</div>}
        {sections
          ? !(folded && rail) && <NavList sections={sections} current={current} />
          : // Hidden and not gone, so open folders are still open afterward.
            !phone && (
              <div hidden={folded} className="px-4 pt-1 pb-4">
                {children}
              </div>
            )}
      </div>
    </nav>
  );

  if (!sections)
    return (
      <RailContext.Provider value={folded}>
        {list}
        <div className="p-2 md:hidden">
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            className="justify-between"
            aria-haspopup="dialog"
            endIcon={<Icon icon={CaretRight} />}
            onClick={() => setPhoneOpen(true)}
          >
            <span className="min-w-0 truncate">{title}</span>
          </Button>
        </div>
        {phone && (
          <PhonePanel open={phoneOpen} onOpenChange={setPhoneOpen} label={title}>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">{children}</div>
          </PhonePanel>
        )}
      </RailContext.Provider>
    );

  return (
    <RailContext.Provider value={folded}>
      {list}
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
