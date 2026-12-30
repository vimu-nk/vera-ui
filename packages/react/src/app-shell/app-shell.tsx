import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { cn } from "../lib/cn";
import { isTyping } from "../lib/overlay";
import {
  SideNavigationProvider,
  type SideNavigationProviderProps,
  useSideNavigation,
} from "../side-navigation/state";
import { SidePanelsProvider, useSidePanels } from "../side-panels/state";

export interface AppShellProps {
  /** An App Header. */
  header?: ReactNode;
  /** A Side Navigation, and a Secondary Navigation after it if there is one. */
  navigation?: ReactNode;
  /** A Bottom Navigation, for phones. */
  bottomNavigation?: ReactNode;
  /** Side Panels: help, comments or details, docked at the end. */
  panels?: ReactNode;
  /** Above everything: a Banner for the whole app, such as planned maintenance. */
  banner?: ReactNode;
  /** Above the page and always in view: Workspace Tabs. Hidden on phones. */
  tabs?: ReactNode;
  /** A Page. */
  children: ReactNode;
  /**
   * Changes with every page, usually the address. A new page then starts at the top, or at the
   * section that the address names after a "#". Back returns to where people had scrolled, and
   * screen readers move on to the new page.
   */
  pageKey?: string;
  /**
   * Remembers the navigation and the open Side Panel under this name in local storage, so the
   * app looks the same tomorrow.
   */
  storageKey?: string;
  /** How the Side Navigation starts and folds. */
  navigationOptions?: Omit<SideNavigationProviderProps, "children" | "storageKey">;
  className?: string;
}

/**
 * The frame of an app: header, navigation, the page, and panels beside it. The header and the
 * navigation are one surface, and the page lies in it with one round corner. On wide screens only
 * the page scrolls, so everything around it stays put, and nothing shifts when a dialog opens.
 * On phones the whole window scrolls, the way browsers expect.
 */
export function AppShell(props: AppShellProps): ReactElement {
  const { storageKey, navigationOptions } = props;
  const nav = useSideNavigation();
  const panels = useSidePanels();
  let shell = <Frame {...props} />;
  // An app that shares their state further up keeps its own.
  if (!panels)
    shell = (
      <SidePanelsProvider storageKey={storageKey && `${storageKey}-panel`}>
        {shell}
      </SidePanelsProvider>
    );
  if (!nav)
    shell = (
      <SideNavigationProvider
        {...navigationOptions}
        storageKey={storageKey && `${storageKey}-navigation`}
      >
        {shell}
      </SideNavigationProvider>
    );
  return shell;
}

function Frame({
  header,
  navigation,
  bottomNavigation,
  panels,
  banner,
  tabs,
  children,
  pageKey,
  className,
}: AppShellProps): ReactElement {
  const main = useRef<HTMLElement>(null);
  usePlace(main, pageKey);
  const nav = useSideNavigation();
  // The bar and the navigation are one surface, with one line around the page.
  const framed = Boolean(header && navigation);
  const beside = framed && nav?.state !== "hidden";
  const open = framed && nav?.state === "open";
  const navWidth = nav?.width ? `${nav.width}px` : "var(--vera-layout-nav-width)";
  // How much of the page's width its scrollbar takes, which differs between computers.
  useLayoutEffect(() => {
    const el = main.current;
    if (!el) return;
    const read = () => {
      el.style.setProperty("--vera-shell-gutter", `${el.offsetWidth - el.clientWidth}px`);
      // For what stays in view beside the page while it scrolls, such as a Secondary Navigation.
      el.style.setProperty("--vera-shell-height", `${el.clientHeight}px`);
      // The middle of the page is not the middle of the window once there is a menu beside it.
      const { left } = el.getBoundingClientRect();
      const middle = left + el.clientWidth / 2;
      el.style.setProperty("--vera-shell-middle", `${Math.round(middle)}px`);
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      style={
        {
          "--shell-bar": header ? "var(--vera-layout-header-height)" : "0px",
          "--shell-foot": bottomNavigation
            ? "calc(3.5rem + 1px + env(safe-area-inset-bottom))"
            : "0px",
        } as CSSProperties
      }
      className={cn(
        "flex min-h-dvh flex-col bg-shell-background text-text-primary",
        "md:h-dvh md:min-h-0 md:overflow-hidden",
        // Room taken at the edges of what scrolls, for sticky parts inside the page.
        "[--vera-shell-bottom:var(--shell-foot)] [--vera-shell-top:var(--shell-bar)] md:[--vera-shell-bottom:0px] md:[--vera-shell-top:0px]",
        "print:block print:h-auto print:overflow-visible",
        className,
      )}
    >
      {banner && <div className="shrink-0 print:hidden">{banner}</div>}
      {header && (
        <div
          // The search in the header starts where the page starts. Not for a header inside the page.
          style={{ "--vera-shell-nav": open ? navWidth : "0px" } as CSSProperties}
          className={cn(
            "z-(--vera-z-nav) shrink-0 max-md:sticky max-md:top-0 print:hidden",
            framed && "md:[&>header]:border-b-transparent",
          )}
        >
          {header}
        </div>
      )}
      <div
        className={cn(
          "flex min-h-0 min-w-0 flex-1 max-md:flex-col print:block",
          framed && "md:bg-side-nav-background",
        )}
      >
        {navigation && (
          <div
            className={cn(
              "contents print:hidden",
              // The page has the line. A Secondary Navigation keeps the one before it.
              framed && "md:[&>nav:not(:has(~nav))]:border-e-transparent",
            )}
          >
            {navigation}
          </div>
        )}
        <div
          className={cn(
            "flex min-h-0 min-w-0 flex-1 flex-col print:block",
            framed &&
              "md:overflow-clip md:border-side-nav-border md:border-t md:bg-shell-background print:overflow-visible print:border-0",
            beside && "md:border-s",
            // Workspace Tabs need the corner themselves.
            beside && !tabs && "md:rounded-ss-300",
          )}
        >
          {tabs && <div className="shrink-0 max-md:hidden print:hidden">{tabs}</div>}
          <main
            ref={main}
            id="main"
            tabIndex={-1}
            className={cn(
              // Relative, so hidden text for screen readers scrolls along and never makes the window longer.
              "relative flex min-h-0 min-w-0 flex-1 flex-col outline-none max-md:pb-(--shell-foot)",
              // Keeps the scrollbar's room, so pages of different lengths do not jump sideways.
              "md:overflow-y-auto md:not-has-[[data-page-flush]]:[scrollbar-gutter:stable] print:overflow-visible",
            )}
          >
            {children}
          </main>
        </div>
        {panels && <div className="contents print:hidden">{panels}</div>}
      </div>
      {bottomNavigation}
    </div>
  );
}

/** Where people were on each page, for as long as the app is open. */
const places = new Map<string, number>();

/** The part of the page that the address names, as in "/profile#activity". */
function namedIn(page: HTMLElement): HTMLElement | null {
  const name = window.location.hash.slice(1);
  if (!name) return null;
  let id = name;
  try {
    id = decodeURIComponent(name);
  } catch {
    // A lone "%" is not an encoded sign. Then the id is what it says.
  }
  const part = document.getElementById(id);
  return part && page.contains(part) ? part : null;
}

/**
 * Starts a new page at the top or at the section in its address, and brings people back to their
 * place when they go back.
 */
function usePlace(main: { current: HTMLElement | null }, key: string | undefined) {
  const returning = useRef(false);
  const before = useRef(key);

  useEffect(() => {
    const onReturn = () => {
      returning.current = true;
      // A router that keeps the same page ignores it, so it must not wait for the next one.
      setTimeout(() => {
        returning.current = false;
      }, 1000);
    };
    window.addEventListener("popstate", onReturn);
    return () => window.removeEventListener("popstate", onReturn);
  }, []);

  // Remembers the place while people scroll: once a new page is drawn, the old one is gone.
  useEffect(() => {
    if (key === undefined) return;
    const el = main.current;
    const save = () => {
      if (before.current === key) places.set(key, el?.scrollTop || window.scrollY);
    };
    el?.addEventListener("scroll", save, { passive: true });
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      el?.removeEventListener("scroll", save);
      window.removeEventListener("scroll", save);
    };
  }, [main, key]);

  useLayoutEffect(() => {
    const el = main.current;
    if (!el || key === undefined || before.current === key) return;
    before.current = key;
    const back = returning.current;
    const top = back ? (places.get(key) ?? 0) : 0;
    returning.current = false;
    const go = () => {
      const part = back ? null : namedIn(el);
      if (part) return part.scrollIntoView({ block: "start", behavior: "instant" });
      el.scrollTop = top;
      if (el.scrollTop !== top) window.scrollTo({ top, behavior: "instant" });
    };
    go();
    const active = document.activeElement;
    // Someone who is typing in the header, or already on the page, stays where they are.
    if (!el.contains(active) && !(active instanceof HTMLElement && isTypingIn(active)))
      el.focus({ preventScroll: true });
    if (top === 0 && (back || !window.location.hash)) return;
    // The rows may still be loading. Try again as the page grows, until people scroll themselves.
    const sizes = new ResizeObserver(go);
    for (const child of Array.from(el.children)) sizes.observe(child);
    const stop = () => {
      sizes.disconnect();
      for (const name of STOPS) window.removeEventListener(name, stop);
    };
    for (const name of STOPS) window.addEventListener(name, stop, { passive: true });
    const timer = setTimeout(stop, 3000);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [main, key]);
}

const STOPS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
const isTypingIn = (el: HTMLElement) => isTyping({ target: el } as unknown as KeyboardEvent);
