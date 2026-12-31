import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Badge } from "../badge/badge";
import { Drawer, DrawerContent } from "../drawer/drawer";
import { Icon, type IconComponent } from "../icon/icon";
import { CloseButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { focusTarget } from "../lib/focus-target";
import { Marker } from "../lib/marker";
import { useMediaQuery } from "../lib/media";
import { quietScrollbar, scrollFocus } from "../lib/scroll-focus";
import { Splitter } from "../lib/splitter";
import { useStored } from "../lib/stored";
import { useWords } from "../lib/use-words";
import { Tooltip } from "../tooltip/tooltip";
import { SidePanelsProvider, useSidePanels } from "./state";
import { sidePanelsWords } from "./words";

export interface SidePanelItem {
  id: string;
  /** One or two words, in Title Case: "Help", "Comments". Also the panel's title. */
  label: string;
  icon: IconComponent;
  /** What the panel shows. */
  content: ReactNode;
  /** How many are waiting, on the icon. */
  count?: number;
  /** What the count means, for screen readers: "unread comments". */
  countLabel?: string;
  /** Small buttons beside the panel's title. */
  actions?: ReactNode;
  /** Stays at the bottom of the panel, such as a box to write a comment. */
  footer?: ReactNode;
  /** Lets the content reach the edges, for lists. */
  flush?: boolean;
}

export interface SidePanelsProps {
  /** Two to five. Keep them in the same order on every page. */
  panels: readonly SidePanelItem[];
  /** Names the strip of icons for screen readers. @default "Panels" */
  label?: string;
  /** Width to begin with, in pixels. @default 360 */
  width?: number;
  /** Remembers the width under this key in local storage. */
  storageKey?: string;
  className?: string;
}

const MIN = 280;
const MAX = 640;

/**
 * Panels docked beside the page for help, comments, history or details. A slim strip of icons
 * opens one at a time, and the page moves aside for it, so people can read and work at once. On
 * tablets and phones a panel slides over the page, and other buttons can open it with
 * `useSidePanels`.
 */
export function SidePanels(props: SidePanelsProps): ReactElement {
  const shared = useSidePanels();
  if (shared) return <Inner {...props} />;
  return (
    <SidePanelsProvider>
      <Inner {...props} />
    </SidePanelsProvider>
  );
}

function Inner({
  panels,
  label,
  width: startWidth = 360,
  storageKey,
  className,
}: SidePanelsProps): ReactElement {
  const words = useWords("sidePanels", sidePanelsWords);
  const state = useSidePanels();
  if (!state) throw new Error("SidePanels needs a SidePanelsProvider");
  const { open, setOpen, toggle, takesFocus, chosen } = state;
  const wide = useMediaQuery("(width >= 66rem)");
  const id = useId();
  const box = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [saved, save] = useStored<number | null>(storageKey, null);
  const [live, setLive] = useState<number | null>(null);
  const width = live ?? saved ?? startWidth;

  const panel = panels.find((each) => each.id === open);
  // While it closes, the last one stays drawn until it is out of sight.
  const last = useRef(panel);
  if (panel) last.current = panel;
  const [leaving, setLeaving] = useState(false);
  const shown = panel ?? (leaving ? last.current : undefined);
  const wasOpen = useRef(Boolean(panel));
  const docked = wide && Boolean(panel);

  useLayoutEffect(() => {
    const now = Boolean(panel);
    if (wasOpen.current && !now) setLeaving(true);
    if (now) setLeaving(false);
    wasOpen.current = now;
  }, [panel]);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => setLeaving(false), 260);
    return () => clearTimeout(timer);
  }, [leaving]);

  // The keyboard follows a panel people open, and goes back where it was when they close it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when another panel opens
  useEffect(() => {
    if (!docked || !takesFocus.current || !box.current) return;
    takesFocus.current = false;
    const active = document.activeElement;
    if (active instanceof HTMLElement && !box.current.contains(active)) opener.current = active;
    focusTarget(box.current);
  }, [docked, open]);

  const close = () => {
    const back = opener.current;
    setOpen(null);
    if (back?.isConnected) back.focus({ preventScroll: true });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.stopPropagation();
    close();
  };

  return (
    <div className={cn("flex h-full shrink-0 max-md:hidden", className)}>
      {wide ? (
        <div
          className={cn(
            "flex h-full overflow-hidden",
            live === null &&
              "transition-[width] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
          )}
          style={{ width: panel ? width + 1 : 0 } as CSSProperties}
        >
          {shown && (
            <>
              <Splitter
                label={words.resize(shown.label)}
                controls={`${id}-panel`}
                axis="x"
                after
                size={width}
                min={MIN}
                max={MAX}
                onResize={setLive}
                onDone={(next) => {
                  setLive(null);
                  save(next);
                }}
                onReset={() => save(null)}
              />
              <aside
                ref={box}
                id={`${id}-panel`}
                aria-label={shown.label}
                inert={!panel}
                onKeyDown={onKeyDown}
                style={{ width }}
                className="flex h-full shrink-0 flex-col bg-side-panel-background outline-none"
              >
                <header className="flex min-h-12 shrink-0 items-center gap-1 ps-4 pe-2">
                  <h2 className="m-0 min-w-0 flex-1 truncate type-heading-compact-01 text-side-panel-title">
                    {shown.label}
                  </h2>
                  {shown.actions}
                  <CloseButton label={words.close(shown.label)} onClick={close} />
                </header>
                <div
                  key={shown.id}
                  ref={scrollFocus}
                  className={cn(
                    "min-h-0 flex-1 animate-enter overflow-y-auto overscroll-contain type-body-01 reduced-motion:animate-none",
                    quietScrollbar,
                    !shown.flush && "px-4 pb-4",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                  )}
                >
                  {shown.content}
                </div>
                {shown.footer && (
                  <div className="shrink-0 border-side-panel-border border-t px-4 py-3">
                    {shown.footer}
                  </div>
                )}
              </aside>
            </>
          )}
        </div>
      ) : (
        <Drawer
          open={Boolean(panel) && chosen}
          onOpenChange={(next) => {
            if (!next) setOpen(null);
          }}
        >
          {last.current && (
            <DrawerContent
              title={last.current.label}
              size="sm"
              footer={last.current.footer && <div className="w-full">{last.current.footer}</div>}
            >
              {last.current.actions && (
                <div className="mb-3 flex justify-end">{last.current.actions}</div>
              )}
              <div className={cn(last.current.flush && "-mx-6")}>{last.current.content}</div>
            </DrawerContent>
          )}
        </Drawer>
      )}
      <nav
        aria-label={label ?? words.label}
        className="flex h-full w-12 flex-col items-center border-side-panel-border border-s bg-side-panel-strip-background py-2"
      >
        <ul className="relative m-0 flex w-full list-none flex-col items-center gap-1 p-0">
          {panels.map((each) => {
            const on = each.id === open && (wide || chosen);
            return (
              <li
                key={each.id}
                data-nav-current={on || undefined}
                className="flex w-full justify-center"
              >
                <Tooltip content={each.label} side="left">
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={on && wide ? `${id}-panel` : undefined}
                    onClick={() => (on ? close() : toggle(each.id))}
                    className={cn(
                      "relative flex size-9 cursor-pointer items-center justify-center rounded-side-panel text-side-panel-strip-icon outline-none",
                      "transition-colors duration-fast-02 hover:bg-side-panel-strip-background-hover",
                      "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
                      on &&
                        "bg-side-panel-strip-background-selected text-side-panel-strip-icon-selected",
                    )}
                  >
                    <Icon icon={each.icon} size="md" weight={on ? "fill" : "regular"} />
                    <span className="sr-only">{each.label}</span>
                    {Boolean(each.count) && (
                      <Badge
                        count={each.count}
                        max={9}
                        tone="danger"
                        label={each.countLabel}
                        className="absolute top-0 left-1/2 ml-0.5 ring-2 ring-side-panel-strip-background"
                      />
                    )}
                  </button>
                </Tooltip>
              </li>
            );
          })}
          <Marker
            as="li"
            axis="y"
            watch={open}
            inset={6}
            className="left-0 rounded-e-full bg-side-panel-marker"
          />
        </ul>
      </nav>
    </div>
  );
}
