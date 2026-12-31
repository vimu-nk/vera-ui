import { List, MagnifyingGlass, SidebarSimple } from "@phosphor-icons/react";
import type { ComponentProps, CSSProperties, ReactElement, ReactNode } from "react";
import { Badge } from "../badge/badge";
import { Icon, type IconComponent } from "../icon/icon";
import { Kbd } from "../kbd/kbd";
import { cn } from "../lib/cn";
import { NavAnchor } from "../lib/nav-link";
import { useWords } from "../lib/use-words";
import { useSideNavigation } from "../side-navigation/state";
import { SkipLink } from "../skip-link/skip-link";
import { Tooltip } from "../tooltip/tooltip";
import { appHeaderWords } from "./words";

const control = [
  "relative flex size-control-md shrink-0 cursor-pointer select-none items-center justify-center rounded-control text-app-header-icon",
  "max-md:size-control-lg transition-colors duration-fast-02 ease-productive-standard outline-none",
  "hover:bg-app-header-item-background-hover hover:text-app-header-text active:bg-app-header-item-background-active",
  "data-[popup-open]:bg-app-header-item-background-active data-[popup-open]:text-app-header-text",
  "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-app-header-focus",
].join(" ");

export interface AppHeaderActionProps extends ComponentProps<"button"> {
  icon: IconComponent;
  /** What it does, in Title Case: "Notifications". Shown as a tooltip. */
  label: string;
  /** How many are waiting. It shows as a red dot, and screen readers hear the number. */
  count?: number;
  /** What the count means, for screen readers: "unread notifications". */
  countLabel?: string;
  /** Keys to show in the tooltip: `["Ctrl", "K"]`. */
  shortcut?: readonly string[];
}

/**
 * An icon button for the App Header, such as Help or Notifications. It also works as the
 * trigger of a menu or popover: `<MenuTrigger render={<AppHeaderAction … />} />`.
 */
export function AppHeaderAction({
  icon,
  label,
  count,
  countLabel,
  shortcut,
  className,
  ...rest
}: AppHeaderActionProps): ReactElement {
  return (
    <Tooltip content={label} shortcut={shortcut} side="bottom">
      <button type="button" {...rest} className={cn(control, className)}>
        <Icon icon={icon} size="md" />
        <span className="sr-only">{label}</span>
        {Boolean(count) && (
          <Badge
            // A new number pops again.
            key={count}
            dot
            label={countLabel ? `${count} ${countLabel}` : `${count}`}
            // Measured from the middle, because the button is larger on phones.
            className="absolute bottom-1/2 left-1/2 mb-0.5 ml-0.5 ring-2 ring-app-header-background"
          />
        )}
      </button>
    </Tooltip>
  );
}

export interface AppHeaderProps {
  /** Your logo, about 20px tall. On a black bar it needs its version for dark. */
  logo?: ReactNode;
  /** The app's name, beside the logo. */
  product?: ReactNode;
  /** Where the logo goes. @default "/" */
  href?: string;
  /**
   * Marks a copy of the app that is not the real one, such as "Test" or "Training", with a
   * colored label and a line along the header, so nobody enters real work there by mistake.
   */
  environment?: { label: string; tone?: "warning" | "info" | "danger" };
  /**
   * Adds the search box. It is a button that opens your search, normally the Command Palette,
   * so give it `onOpen`. On phones it is an icon.
   */
  search?: { onOpen: () => void; placeholder?: string; shortcut?: readonly string[] };
  /** Links across the header, such as a Navigation Menu. Hidden on phones. */
  children?: ReactNode;
  /** Help, notifications and other App Header Actions. */
  actions?: ReactNode;
  /** The Account Menu, last. */
  account?: ReactNode;
  /**
   * `auto` follows the theme, like the Side Navigation below it. `dark` keeps the bar black in
   * both themes.
   * @default "auto"
   */
  theme?: "auto" | "dark";
  /** Where the built-in Skip Link jumps. `null` leaves it out. @default "#main" */
  skipTo?: string | null;
  className?: string;
}

/**
 * The bar across the top of every page. It holds the product, the search, a few actions and the
 * account. In an App Shell it is one surface with the Side Navigation, and the search starts where
 * the page starts. Inside a SideNavigationProvider it also gets the button that opens the Side
 * Navigation on phones, and wherever folding hides it completely.
 */
export function AppHeader({
  logo,
  product,
  href = "/",
  environment,
  search,
  children,
  actions,
  account,
  theme = "auto",
  skipTo = "#main",
  className,
}: AppHeaderProps): ReactElement {
  const words = useWords("appHeader", appHeaderWords);
  const nav = useSideNavigation();
  const tone = environment?.tone ?? "warning";
  const folded = nav?.state !== "open";
  // Otherwise the Side Navigation has the button itself.
  const hides = nav?.collapse === "hidden" || nav?.state === "hidden";
  return (
    <>
      {skipTo && <SkipLink href={skipTo} />}
      <header
        {...(theme === "dark" ? { "data-theme": "dark", style: BLACK } : {})}
        className={cn(
          // It starts where the icons of the navigation start, and ends where the page ends.
          "relative flex h-layout-header-height w-full shrink-0 items-center gap-inline-md border-app-header-border border-b bg-app-header-background ps-2 pe-page-margin text-app-header-text",
          "z-(--vera-z-nav) max-md:gap-1 max-md:pe-2",
          className,
        )}
      >
        {environment && (
          <span
            aria-hidden="true"
            className={cn("absolute inset-x-0 -bottom-px h-0.5", ENVIRONMENT[tone])}
          />
        )}
        <div
          className={cn(
            "flex min-w-0 items-center gap-inline-md max-md:gap-1",
            // As wide as the navigation below, so what follows starts in line with the page.
            "md:min-w-[calc(var(--vera-shell-nav,0px)+var(--vera-space-page-margin)-var(--vera-space-inline-md)-0.5rem+1px)]",
            "transition-[min-width] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
          )}
        >
          {nav && (
            <>
              {hides && (
                <Tooltip
                  content={folded ? words.openNavigation : words.foldNavigation}
                  shortcut={nav.shortcut ?? undefined}
                  side="bottom"
                >
                  <button
                    type="button"
                    aria-label={words.navigation}
                    aria-expanded={!folded}
                    onClick={nav.toggle}
                    // The name of the app then stands over the labels of the navigation.
                    className={cn(control, "-me-inline-md max-md:hidden")}
                  >
                    <Icon icon={SidebarSimple} size="md" />
                  </button>
                </Tooltip>
              )}
              <button
                type="button"
                aria-label={words.menu}
                aria-haspopup="dialog"
                aria-expanded={nav.phoneOpen}
                onClick={() => nav.setPhoneOpen(true)}
                className={cn(control, "md:hidden")}
              >
                <Icon icon={List} size="md" />
              </button>
            </>
          )}
          <NavAnchor
            href={href}
            className={cn(
              "flex min-w-0 items-center gap-2 rounded-control px-0.5 py-1 text-inherit no-underline outline-none",
              "focus-visible:outline-2 focus-visible:outline-app-header-focus",
              // Over the icons of the navigation, when no button stands before it.
              !nav && "ms-1.5",
              nav && !hides && "md:ms-1.5",
            )}
          >
            {logo}
            {product && <span className="truncate type-heading-compact-01">{product}</span>}
            {!product && <span className="sr-only">{words.home}</span>}
          </NavAnchor>
          {environment && (
            <span
              className={cn(
                "shrink-0 rounded-tag px-1.5 type-label-01 font-semibold text-app-header-environment-text",
                ENVIRONMENT[tone],
              )}
            >
              {environment.label}
            </span>
          )}
        </div>
        {children && <div className="flex h-full items-center max-md:hidden">{children}</div>}
        <div className="flex min-w-0 flex-1 max-md:justify-end">
          {search && (
            <>
              <button
                type="button"
                onClick={search.onOpen}
                className={cn(
                  "flex h-control-md w-full max-w-[24rem] cursor-pointer items-center gap-2 rounded-input border border-transparent bg-app-header-field-background ps-2.5 pe-1.5",
                  "type-body-compact-01 text-app-header-text-muted transition-colors duration-fast-02 outline-none max-md:hidden",
                  "hover:bg-app-header-field-background-hover hover:text-app-header-text",
                  // Its icon and words say what it is. Who asks for more contrast gets the edge.
                  "contrast-more:border-border-field",
                  "focus-visible:outline-2 focus-visible:outline-app-header-focus",
                )}
              >
                <Icon icon={MagnifyingGlass} size="sm" />
                <span className="min-w-0 flex-1 truncate text-start">
                  {search.placeholder ?? words.searchPlaceholder}
                </span>
                <Kbd keys={search.shortcut ?? ["mod", "k"]} className="shrink-0" />
              </button>
              <button
                type="button"
                aria-label={words.search}
                onClick={search.onOpen}
                className={cn(control, "md:hidden")}
              >
                <Icon icon={MagnifyingGlass} size="md" />
              </button>
            </>
          )}
        </div>
        {(actions || account) && (
          <div className="flex shrink-0 items-center gap-inline-xs">
            {actions}
            {account && <div className="flex md:ms-1">{account}</div>}
          </div>
        )}
      </header>
    </>
  );
}

/** The dark theme for the bar alone, on the darkest gray. */
const BLACK = { "--vera-app-header-background": "var(--vera-color-background)" } as CSSProperties;

const ENVIRONMENT = {
  warning: "bg-app-header-environment-warning",
  info: "bg-app-header-environment-info",
  danger: "bg-app-header-environment-danger",
} as const;
