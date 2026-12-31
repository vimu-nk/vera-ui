import { DotsThree } from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { Badge } from "../badge/badge";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { Marker } from "../lib/marker";
import { NavAnchor } from "../lib/nav-link";
import { useWords } from "../lib/use-words";
import { useSideNavigation } from "../side-navigation/state";
import { bottomNavigationWords } from "./words";

export interface BottomNavigationItem {
  id: string;
  /** One short word if you can: "Home", "Approvals". */
  label: string;
  icon: IconComponent;
  href: string;
  /** How many are waiting there, on the corner of the icon. */
  count?: number;
  /** What the count means, for screen readers. */
  countLabel?: string;
}

export interface BottomNavigationProps {
  /** Three to five places. With More, up to four. */
  items: readonly BottomNavigationItem[];
  /** The `id` of the page people are on. */
  current?: string | null;
  /**
   * Adds More at the end, which opens the Side Navigation's phone panel with everything else.
   * On by default inside a SideNavigationProvider.
   */
  more?: boolean;
  /** Called by More, when there is no SideNavigationProvider. */
  onMore?: () => void;
  /** Names it for screen readers. @default "Quick" */
  label?: string;
  /** fixed sits on the bottom of the screen; absolute on the bottom of its container. @default "fixed" */
  position?: "fixed" | "absolute";
  className?: string;
}

const itemClasses = [
  "relative flex h-14 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 px-1 text-bottom-nav-text no-underline",
  "type-legal-01 outline-none transition-colors duration-fast-02 active:bg-bottom-nav-background-active",
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
  "aria-[current=page]:font-semibold aria-[current=page]:text-bottom-nav-text-selected",
].join(" ");

/**
 * The three to five places people go most, along the bottom of the screen within thumb reach.
 * Phones only; wider screens use the Side Navigation.
 */
export function BottomNavigation({
  items,
  current,
  more,
  onMore,
  label,
  position = "fixed",
  className,
}: BottomNavigationProps): ReactElement {
  const words = useWords("bottomNavigation", bottomNavigationWords);
  const nav = useSideNavigation();
  const showMore = more ?? Boolean(onMore ?? nav);
  const places = items.slice(0, showMore ? 4 : 5);
  return (
    <nav
      aria-label={label ?? words.label}
      className={cn(
        "inset-x-0 bottom-0 z-(--vera-z-nav) border-bottom-nav-border border-t bg-bottom-nav-background pb-[env(safe-area-inset-bottom)] md:hidden",
        position,
        className,
      )}
    >
      <ul className="relative flex">
        {places.map((item) => {
          const on = item.id === current;
          return (
            <li key={item.id} className="flex min-w-0 flex-1" data-nav-current={on || undefined}>
              <NavAnchor
                href={item.href}
                aria-current={on ? "page" : undefined}
                className={itemClasses}
              >
                <Badge
                  count={item.count}
                  tone="danger"
                  label={item.countLabel}
                  // Starts at the icon's corner and grows outwards, so a long number never covers it.
                  className="-top-1 left-3.5 ml-0 ring-bottom-nav-background"
                >
                  <Icon
                    icon={item.icon}
                    size="lg"
                    weight={on ? "fill" : "regular"}
                    className={cn(on && "text-icon-interactive")}
                  />
                </Badge>
                <span className="max-w-full truncate">{item.label}</span>
              </NavAnchor>
            </li>
          );
        })}
        {showMore && (
          <li className="flex min-w-0 flex-1">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={nav?.phoneOpen}
              onClick={() => (onMore ? onMore() : nav?.setPhoneOpen(true))}
              className={itemClasses}
            >
              <Icon icon={DotsThree} size="lg" weight="bold" />
              {words.more}
            </button>
          </li>
        )}
        <Marker
          as="li"
          axis="x"
          watch={current}
          inset={16}
          className="-top-px rounded-b-full bg-bottom-nav-marker"
        />
      </ul>
    </nav>
  );
}
