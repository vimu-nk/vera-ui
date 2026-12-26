import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CloseButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { useMediaQuery } from "../lib/media";
import { isTyping, layer, scrim, smooth, springStyle } from "../lib/overlay";
import { useWords } from "../lib/use-words";
import { SearchInput } from "../search-input/search-input";
import { filterSections, NavList, type NavSection } from "./nav-list";
import { RailContext, SideNavigationProvider, useSideNavigation } from "./state";
import { sideNavigationWords } from "./words";

const MIN_WIDTH = 200;
const MAX_WIDTH = 400;
/** Dragged narrower than this, it snaps to the rail. */
const SNAP = 140;

export interface SideNavigationProps {
  /** Items in groups. Five to nine items at the top level stay easy to scan. */
  sections: readonly NavSection[];
  /** The `id` of the page people are on. */
  current?: string | null;
  /** Names it for screen readers. @default "Main" */
  label?: string;
  /** Above the list and always in view, such as a Workspace Switcher. */
  header?: ReactNode;
  /** Below the list and always in view, such as Help or an Account Menu. */
  footer?: ReactNode;
  /** Above the sections, scrolling with them, such as Pinned and Recent. */
  children?: ReactNode;
  /** Shows a box that narrows a long list as people type. */
  filter?: boolean;
  /** Lets people drag the edge to change the width. */
  resizable?: boolean;
  /** G then a letter goes to the item with that `goTo`. @default true */
  goToShortcuts?: boolean;
  className?: string;
}

/**
 * The app's main navigation down the side: open with labels, folded to a rail of icons, or
 * hidden. One marker glides to the current page. On phones it is a panel that slides in. Put a
 * SideNavigationProvider around the shell so the App Header can open and fold it.
 */
export function SideNavigation(props: SideNavigationProps): ReactElement {
  const shared = useSideNavigation();
  if (shared) return <Inner {...props} />;
  return (
    <SideNavigationProvider>
      <Inner {...props} />
    </SideNavigationProvider>
  );
}

function Inner({
  sections,
  current,
  label: given,
  header,
  footer,
  children,
  filter = false,
  resizable = false,
  goToShortcuts = true,
  className,
}: SideNavigationProps): ReactElement {
  const words = useWords("sideNavigation", sideNavigationWords);
  const label = given ?? words.label;
  const nav = useSideNavigation();
  if (!nav) throw new Error("SideNavigation needs a SideNavigationProvider");
  const phone = useMediaQuery("(width < 42rem)");
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState<number | null>(null);
  const rail = nav.state === "rail" && !phone;
  const hidden = nav.state === "hidden";
  const waiting = useGoTo(goToShortcuts ? sections : [], root);

  const shown = useMemo(() => filterSections(sections, query), [sections, query]);
  const filtering = query.trim() !== "";
  const { setPhoneOpen } = nav;

  // A new page closes the phone panel and ends the search.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the page changes
  useEffect(() => {
    setPhoneOpen(false);
    setQuery("");
  }, [current]);

  const content = (
    <>
      {header && <div className="shrink-0 p-2 pb-0">{header}</div>}
      {filter && !rail && (
        <div className="shrink-0 px-2 pt-2">
          <SearchInput
            size={phone ? "lg" : "md"}
            aria-label={words.filter}
            placeholder={words.filter}
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            onSearch={() => {
              if (filtering) list.current?.querySelector<HTMLElement>("a[data-row-link]")?.click();
            }}
          />
        </div>
      )}
      <div
        ref={list}
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]"
      >
        <NavList
          sections={shown}
          current={current}
          hints={waiting}
          expandAll={filtering}
          onNavigate={() => nav.setPhoneOpen(false)}
        >
          {!filtering && children}
        </NavList>
        {filtering && shown.length === 0 && (
          <p className="px-4 py-2 type-body-compact-01 text-side-nav-text-muted">
            {words.noMatch(query.trim())}
          </p>
        )}
      </div>
      {footer && (
        <div className="shrink-0 border-side-nav-divider border-t p-2 max-md:pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {footer}
        </div>
      )}
    </>
  );

  if (phone) {
    return (
      <BaseDrawer.Root
        open={nav.phoneOpen}
        onOpenChange={(open) => nav.setPhoneOpen(open)}
        swipeDirection="left"
      >
        <BaseDrawer.Portal>
          <BaseDrawer.Backdrop className={cn(scrim, layer.dialog)} />
          <BaseDrawer.Viewport className={cn("fixed inset-0 flex justify-start", layer.dialog)}>
            <BaseDrawer.Popup
              style={springStyle(smooth)}
              className={cn(
                "flex h-full w-80 max-w-[calc(100vw-3rem)] flex-col border-side-nav-border border-e bg-side-nav-background shadow-dialog outline-none",
                "transition-[transform,opacity] duration-(--vera-spring-ms) ease-(--vera-spring)",
                "[transform:translateX(var(--drawer-swipe-movement-x))] data-[swiping]:duration-0",
                "data-[starting-style]:[transform:translateX(-100%)] data-[ending-style]:[transform:translateX(-100%)]",
                "data-[ending-style]:duration-moderate-01 data-[ending-style]:ease-productive-exit",
                "reduced-motion:data-[starting-style]:[transform:none] reduced-motion:data-[ending-style]:[transform:none]",
                "reduced-motion:data-[starting-style]:opacity-0 reduced-motion:data-[ending-style]:opacity-0",
              )}
            >
              <div className="flex h-layout-header-height shrink-0 items-center justify-between border-side-nav-divider border-b ps-4 pe-2">
                <BaseDrawer.Title className="type-heading-compact-02 text-side-nav-text">
                  {label}
                </BaseDrawer.Title>
                <BaseDrawer.Close render={<CloseButton size="lg" label={words.closeMenu} />} />
              </div>
              <RailContext.Provider value={false}>
                <nav aria-label={label} className="flex min-h-0 flex-1 flex-col">
                  {content}
                </nav>
              </RailContext.Provider>
            </BaseDrawer.Popup>
          </BaseDrawer.Viewport>
        </BaseDrawer.Portal>
      </BaseDrawer.Root>
    );
  }

  const width = dragging ?? nav.width;

  return (
    <RailContext.Provider value={rail}>
      <nav
        ref={root}
        aria-label={label}
        inert={hidden}
        data-state={nav.state}
        style={width && !rail && !hidden ? ({ width } as CSSProperties) : undefined}
        className={cn(
          "relative flex h-full w-layout-nav-width shrink-0 flex-col border-side-nav-border border-e bg-side-nav-background",
          // A server does not know the width, so CSS keeps its menu off phones until the panel takes over.
          "max-md:hidden",
          "transition-[width] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
          rail && "w-layout-nav-width-collapsed",
          hidden && "w-0 overflow-hidden border-e-0",
          dragging !== null && "transition-none select-none",
          className,
        )}
      >
        {content}
        {resizable && !hidden && (
          <Resizer
            width={width}
            rail={rail}
            onDrag={setDragging}
            onDone={(next) => {
              setDragging(null);
              if (next < SNAP) nav.setState("rail");
              else {
                if (rail) nav.setState("open");
                nav.setWidth(next);
              }
            }}
            onReset={() => nav.setWidth(null)}
          />
        )}
      </nav>
    </RailContext.Provider>
  );
}

const clamp = (value: number) => Math.min(Math.max(value, MIN_WIDTH), MAX_WIDTH);

function Resizer({
  width,
  rail,
  onDrag,
  onDone,
  onReset,
}: {
  width: number | null;
  rail: boolean;
  onDrag: (width: number | null) => void;
  onDone: (width: number) => void;
  onReset: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const measured = () => ref.current?.parentElement?.offsetWidth ?? 232;

  const start = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    const from = event.clientX;
    const before = measured();
    let raw = before;
    let moved = false;
    setActive(true);
    const move = (e: globalThis.PointerEvent) => {
      raw = before + e.clientX - from;
      moved ||= Math.abs(e.clientX - from) > 3;
      if (moved && !rail) onDrag(raw < SNAP ? MIN_WIDTH : clamp(raw));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setActive(false);
      if (moved) onDone(raw < SNAP ? raw : clamp(raw));
      else onDrag(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const words = useWords("sideNavigation", sideNavigationWords);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 48 : 16;
    if (event.key === "ArrowLeft") onDone(clamp(measured() - step));
    else if (event.key === "ArrowRight") onDone(clamp(measured() + step));
    else if (event.key === "Home") onDone(MIN_WIDTH);
    else if (event.key === "End") onDone(MAX_WIDTH);
    else if (event.key === "Enter") onReset();
    else return;
    event.preventDefault();
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: a focusable splitter has no native element
    <div
      ref={ref}
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={words.resize}
      aria-valuenow={rail ? 48 : (width ?? 232)}
      aria-valuemin={48}
      aria-valuemax={MAX_WIDTH}
      data-dragging={active || undefined}
      className={cn(
        "absolute inset-y-0 -end-1 z-1 w-2 cursor-col-resize touch-none outline-none",
        "after:absolute after:inset-y-0 after:start-[3px] after:w-0.5 after:bg-side-nav-resize after:opacity-0 after:transition-opacity",
        "hover:after:opacity-100 focus-visible:after:opacity-100 data-[dragging]:after:opacity-100",
      )}
      onPointerDown={start}
      onDoubleClick={onReset}
      onKeyDown={onKeyDown}
    />
  );
}

/** G, then a letter: goes to a top-level page. True while it waits for the letter. */
function useGoTo(sections: readonly NavSection[], root: RefObject<HTMLElement | null>): boolean {
  const [waiting, setWaiting] = useState(false);
  const saved = useRef(sections);
  saved.current = sections;
  const enabled = sections.some((s) => s.items.some((item) => item.goTo));

  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    let armed = false;
    const disarm = () => {
      armed = false;
      window.clearTimeout(timer);
      setWaiting(false);
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event)) return;
      // Menus and lists use letters to jump to an item.
      if ((event.target as HTMLElement | null)?.closest("[role=menu], [role=listbox]")) return;
      const key = event.key.toLowerCase();
      if (armed) {
        disarm();
        const item = saved.current.flatMap((s) => s.items).find((i) => i.goTo === key);
        if (!item) return;
        event.preventDefault();
        root.current?.querySelector<HTMLElement>(`[data-nav-id="${CSS.escape(item.id)}"]`)?.click();
      } else if (key === "g") {
        armed = true;
        setWaiting(true);
        timer = window.setTimeout(disarm, 1600);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [enabled, root]);

  return waiting;
}
