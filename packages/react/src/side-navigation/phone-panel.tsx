import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import type { ReactElement, ReactNode } from "react";
import { CloseButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { layer, scrim, smooth, springStyle } from "../lib/overlay";
import { useWords } from "../lib/use-words";
import { RailContext } from "./state";
import { sideNavigationWords } from "./words";

/** On a phone, a navigation is a panel that slides in from the start edge. */
export function PhonePanel({
  open,
  onOpenChange,
  label,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Titles the panel and names the navigation in it. */
  label: string;
  children: ReactNode;
}): ReactElement {
  const words = useWords("sideNavigation", sideNavigationWords);
  return (
    <BaseDrawer.Root open={open} onOpenChange={(next) => onOpenChange(next)} swipeDirection="left">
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
                {children}
              </nav>
            </RailContext.Provider>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  );
}
