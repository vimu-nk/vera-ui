import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
import {
  type CSSProperties,
  createContext,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { DialogClose, DialogContext } from "../dialog/dialog";
import { CloseButton, IconButton } from "../icon-button/icon-button";
import { cn, tv } from "../lib/cn";
import { useGuardedOpen } from "../lib/guarded-open";
import { bouncy } from "../lib/motion";
import {
  firstField,
  layer,
  modalDescription,
  scrim,
  sheetHandle,
  smooth,
  springStyle,
  useScrollEdges,
} from "../lib/overlay";
import { useStepMotion } from "../lib/step-motion";
import { readStored, writeStored } from "../lib/stored";
import { useWords } from "../lib/use-words";
import { UnsavedChangesDialog } from "../unsaved-changes/unsaved-changes";
import { drawerWords } from "./words";

interface RootProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** True while there are unsaved changes: closing then asks Keep Editing or Discard Changes. */
  dirty?: boolean;
  /**
   * True while something runs that closing would cut off, such as an upload. Nothing that people
   * do closes it then, not even a swipe. `useDialog().close()` still works. @default false
   */
  locked?: boolean;
  children: ReactNode;
}

export interface DrawerProps extends RootProps {
  /** The edge it slides in from. @default "right" */
  side?: "right" | "left";
  /**
   * `false` keeps the page usable beside the drawer, for details people compare with the list
   * behind. @default true
   */
  modal?: boolean;
}

const SideContext = createContext<"right" | "left">("right");

/** Holds a drawer's open state. Put a DrawerTrigger and a DrawerContent inside. */
export function Drawer({
  open,
  defaultOpen,
  onOpenChange,
  dirty,
  locked = false,
  side = "right",
  modal = true,
  children,
}: DrawerProps): ReactElement {
  const state = useGuardedOpen({ open, defaultOpen, onOpenChange, dirty, locked });
  return (
    <DialogContext.Provider value={{ close: state.close, modal, open: state.open, locked }}>
      <SideContext.Provider value={side}>
        <BaseDrawer.Root
          open={state.open}
          onOpenChange={state.request}
          swipeDirection={side}
          modal={modal}
          disablePointerDismissal={!modal}
        >
          {children}
        </BaseDrawer.Root>
      </SideContext.Provider>
      <UnsavedChangesDialog
        open={state.asking}
        onKeepEditing={state.keepEditing}
        onDiscard={state.discard}
      />
    </DialogContext.Provider>
  );
}

/** The button that opens the drawer. Pass your own with `render`. */
export const DrawerTrigger = BaseDrawer.Trigger;
export type DrawerTriggerProps = BaseDrawer.Trigger.Props;

/**
 * Closes the drawer or sheet (asking first when there are unsaved changes). Pass your own button
 * with `render`. It is off while the drawer is `locked`.
 */
export const DrawerClose = DialogClose;

const drawerStyles = tv({
  slots: {
    viewport: "fixed inset-0 flex items-stretch",
    popup: [
      "relative flex h-full w-(--drawer-width) max-w-[calc(100vw-2.5rem)] flex-col",
      "border-sheet-border bg-sheet-background text-sheet-text shadow-dialog outline-none",
      "max-md:w-full max-md:max-w-[calc(100vw-1rem)]",
      "transition-[transform,opacity] duration-(--vera-spring-ms) ease-(--vera-spring)",
      "[transform:translateX(var(--drawer-swipe-movement-x))] data-[swiping]:duration-0 data-[swiping]:select-none",
      "data-[ending-style]:duration-moderate-01 data-[ending-style]:ease-productive-exit",
      "reduced-motion:data-[starting-style]:[transform:none] reduced-motion:data-[ending-style]:[transform:none]",
      "reduced-motion:data-[starting-style]:opacity-0 reduced-motion:data-[ending-style]:opacity-0",
    ],
    resizer: [
      "absolute inset-y-0 z-1 w-2 cursor-col-resize touch-none outline-none max-md:hidden",
      "after:absolute after:inset-y-0 after:w-0.5 after:bg-sheet-resize after:opacity-0 after:transition-opacity",
      "hover:after:opacity-100 focus-visible:after:opacity-100 data-[dragging]:after:opacity-100",
    ],
  },
  variants: {
    side: {
      right: {
        viewport: "justify-end",
        popup:
          "border-s data-[starting-style]:[transform:translateX(100%)] data-[ending-style]:[transform:translateX(100%)]",
        resizer: "-start-1 after:start-[3px]",
      },
      left: {
        viewport: "justify-start",
        popup:
          "border-e data-[starting-style]:[transform:translateX(-100%)] data-[ending-style]:[transform:translateX(-100%)]",
        resizer: "-end-1 after:end-[3px]",
      },
    },
  },
});

const sizes = { sm: 384, md: 512, lg: 768 } as const;
const MIN_WIDTH = 320;

export interface DrawerContentProps {
  /** Names what is shown or edited, in Title Case: "Shipment 4471". */
  title: ReactNode;
  /** A line under the title, such as a status or owner. */
  description?: ReactNode;
  /** The body. Scrolls when tall; the header and footer stay put. */
  children?: ReactNode;
  /** Buttons along the bottom, primary last. */
  footer?: ReactNode;
  /** Starting width: `sm` 384px, `md` 512px, `lg` 768px. Phones always use the full width. @default "md" */
  size?: keyof typeof sizes;
  /** Lets people drag the inner edge (or use the arrow keys on it) to change the width. */
  resizable?: boolean;
  /** Remembers the width people chose under this key in local storage. */
  storageKey?: string;
  /**
   * Record stepping: called by the Previous button and Alt+↑, to show the record above
   * without closing the drawer. The new record slides in from the side it came from, and the
   * body scrolls back to the top. Leave out to hide the buttons.
   */
  onPrevious?: () => void;
  /** Called by the Next button and Alt+↓, to show the record below. */
  onNext?: () => void;
  /** Where the record sits in the list, such as "3 of 120". */
  position?: ReactNode;
  className?: string;
}

function readWidth(key: string | undefined, fallback: number): number {
  const saved = readStored<number>(key);
  return typeof saved === "number" && saved >= MIN_WIDTH ? saved : fallback;
}

/**
 * A panel that slides in from the side for record details, filters or an edit form, while the
 * page stays in view. Swipe it away on touch screens. Use `onPrevious` and `onNext` to step
 * through a list without closing it.
 */
export function DrawerContent({
  title,
  description,
  children,
  footer,
  size = "md",
  resizable = false,
  storageKey,
  onPrevious,
  onNext,
  position,
  className,
}: DrawerContentProps): ReactElement {
  const { modal } = useContext(DialogContext);
  const body = useScrollEdges<HTMLDivElement>();
  const [width, setWidth] = useState(() => readWidth(storageKey, sizes[size]));
  const [dragging, setDragging] = useState(false);
  const swipeSide = useContext(SideContext);
  const styles = drawerStyles({ side: swipeSide });

  useEffect(() => {
    if (resizable) writeStored(storageKey, Math.round(width));
  }, [storageKey, resizable, width]);

  const clamp = (value: number) =>
    Math.min(Math.max(value, MIN_WIDTH), Math.max(MIN_WIDTH, window.innerWidth - 40));
  const growSign = swipeSide === "right" ? -1 : 1;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = width;
    setDragging(true);
    const move = (e: globalThis.PointerEvent) =>
      setWidth(clamp(startWidth + growSign * (e.clientX - startX)));
    const up = () => {
      setDragging(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const onResizeKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 64 : 16;
    if (event.key === "ArrowLeft") setWidth((w) => clamp(w - growSign * step));
    else if (event.key === "ArrowRight") setWidth((w) => clamp(w + growSign * step));
    else if (event.key === "Home") setWidth(MIN_WIDTH);
    else if (event.key === "End") setWidth(clamp(Number.POSITIVE_INFINITY));
    else return;
    event.preventDefault();
  };

  const words = useWords("drawer", drawerWords);
  const stepping = Boolean(onPrevious || onNext);
  const popup = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const direction = useRef<1 | -1 | null>(null);
  const playStep = useStepMotion("y");

  const goTo = (way: 1 | -1) => {
    const go = way === 1 ? onNext : onPrevious;
    if (!go) return;
    direction.current = way;
    go();
  };

  // Plays when the new record arrives, so it also works when the app has to fetch it first.
  // biome-ignore lint/correctness/useExhaustiveDependencies: title and position mark a new record
  useLayoutEffect(() => {
    if (direction.current === null) return;
    const way = direction.current;
    direction.current = null;
    if (body.area.current) body.area.current.scrollTop = 0;
    playStep(way, heading.current, body.area.current);
  }, [title, position]);

  return (
    <BaseDrawer.Portal>
      {modal && <BaseDrawer.Backdrop className={cn(scrim, layer.dialog)} />}
      <BaseDrawer.Viewport
        className={cn(styles.viewport(), layer.dialog, !modal && "pointer-events-none")}
      >
        <BaseDrawer.Popup
          ref={popup}
          // On the first field of a form. Without one, or on touch, on the drawer itself.
          initialFocus={(way) =>
            (way !== "touch" && firstField(body.area.current)) || popup.current
          }
          style={{ ...springStyle(smooth), "--drawer-width": `${width}px` } as CSSProperties}
          className={cn(styles.popup(), "pointer-events-auto", className)}
          onKeyDown={(event) => {
            if (!event.altKey) return;
            if (event.key === "ArrowUp" && onPrevious) {
              event.preventDefault();
              goTo(-1);
            } else if (event.key === "ArrowDown" && onNext) {
              event.preventDefault();
              goTo(1);
            }
          }}
        >
          {resizable && (
            // biome-ignore lint/a11y/useSemanticElements: a focusable splitter has no native element
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label={words.resize}
              aria-valuenow={Math.round(width)}
              aria-valuemin={MIN_WIDTH}
              data-base-ui-swipe-ignore=""
              data-dragging={dragging ? "" : undefined}
              className={styles.resizer()}
              onPointerDown={onPointerDown}
              onKeyDown={onResizeKey}
            />
          )}
          <div
            className={cn(
              "flex shrink-0 items-start gap-2 border-b ps-6 pe-4 pt-4 pb-3 transition-colors",
              body.top ? "border-sheet-divider" : "border-transparent",
            )}
          >
            <div
              ref={heading}
              // Screen readers hear the new record's name after stepping.
              aria-live={stepping ? "polite" : undefined}
              className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1"
            >
              <BaseDrawer.Title className="truncate type-heading-02 text-sheet-title">
                {title}
              </BaseDrawer.Title>
              {description && (
                <BaseDrawer.Description className="type-body-compact-01 text-sheet-text">
                  {description}
                </BaseDrawer.Description>
              )}
            </div>
            {stepping && (
              <div className="flex items-center gap-1">
                {position && (
                  <span className="me-1 type-label-01 text-sheet-text tabular-nums">
                    {position}
                  </span>
                )}
                <IconButton
                  icon={CaretUp}
                  label={words.previous}
                  shortcut={["alt", "up"]}
                  size="sm"
                  disabled={!onPrevious}
                  focusableWhenDisabled
                  onClick={() => goTo(-1)}
                />
                <IconButton
                  icon={CaretDown}
                  label={words.next}
                  shortcut={["alt", "down"]}
                  size="sm"
                  disabled={!onNext}
                  focusableWhenDisabled
                  onClick={() => goTo(1)}
                />
              </div>
            )}
            <DrawerClose render={<CloseButton />} />
          </div>
          <BaseDrawer.Content
            ref={body.ref}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6 type-body-01"
          >
            {children}
          </BaseDrawer.Content>
          {footer && (
            <div
              className={cn(
                "flex shrink-0 flex-wrap items-center justify-end gap-2 border-t px-6 py-4 transition-colors",
                body.bottom ? "border-sheet-divider" : "border-transparent",
              )}
            >
              {footer}
            </div>
          )}
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}

export interface BottomSheetProps extends RootProps {
  /**
   * Heights the sheet can rest at, smallest first: fractions of the screen (0.5), pixels (320)
   * or "20rem". Leave out to fit the content.
   */
  snapPoints?: BaseDrawer.Root.SnapPoint[];
}

/**
 * Holds a bottom sheet's open state. Put a DrawerTrigger and a BottomSheetContent inside.
 * Mainly for phones: it rises from the bottom edge, rests at its snap points and closes with a
 * swipe down.
 */
export function BottomSheet({
  open,
  defaultOpen,
  onOpenChange,
  dirty,
  locked = false,
  snapPoints,
  children,
}: BottomSheetProps): ReactElement {
  const state = useGuardedOpen({ open, defaultOpen, onOpenChange, dirty, locked });
  return (
    <DialogContext.Provider value={{ close: state.close, modal: true, open: state.open, locked }}>
      <BaseDrawer.Root
        open={state.open}
        onOpenChange={state.request}
        swipeDirection="down"
        snapPoints={snapPoints}
        defaultSnapPoint={snapPoints?.[0]}
      >
        {children}
      </BaseDrawer.Root>
      <UnsavedChangesDialog
        open={state.asking}
        onKeepEditing={state.keepEditing}
        onDiscard={state.discard}
      />
    </DialogContext.Provider>
  );
}

export interface BottomSheetContentProps {
  /** Names the sheet, in Title Case. */
  title: ReactNode;
  /** A sentence under the title. */
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons along the bottom. On phones they sit within thumb reach. */
  footer?: ReactNode;
  className?: string;
}

/** The sheet itself, with a grab bar, a title, a scrolling body and an optional footer. */
export function BottomSheetContent({
  title,
  description,
  children,
  footer,
  className,
}: BottomSheetContentProps): ReactElement {
  return (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop className={cn(scrim, layer.dialog)} />
      <BaseDrawer.Viewport
        className={cn("fixed inset-0 flex items-end justify-center", layer.dialog)}
      >
        <BaseDrawer.Popup
          style={springStyle(bouncy)}
          className={cn(
            "relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[40rem] flex-col",
            "rounded-t-sheet border border-b-0 border-sheet-border bg-sheet-background text-sheet-text shadow-dialog outline-none",
            "transition-[transform,opacity] duration-(--vera-spring-ms) ease-(--vera-spring)",
            "[transform:translateY(calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)))]",
            "data-[starting-style]:[transform:translateY(100%)] data-[ending-style]:[transform:translateY(100%)]",
            "data-[ending-style]:duration-moderate-01 data-[ending-style]:ease-productive-exit",
            "data-[swiping]:duration-0 data-[swiping]:select-none",
            "reduced-motion:data-[starting-style]:[transform:none] reduced-motion:data-[ending-style]:[transform:none]",
            "reduced-motion:data-[starting-style]:opacity-0 reduced-motion:data-[ending-style]:opacity-0",
            className,
          )}
        >
          <div className="shrink-0 px-5 pt-2 pb-3">
            <div aria-hidden className={sheetHandle} />
            <BaseDrawer.Title className="type-heading-02 text-sheet-title">
              {title}
            </BaseDrawer.Title>
            {description && (
              <BaseDrawer.Description className={cn(modalDescription, "mt-0.5")}>
                {description}
              </BaseDrawer.Description>
            )}
          </div>
          <BaseDrawer.Content className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 type-body-01">
            {children}
          </BaseDrawer.Content>
          {footer && (
            <div className="flex shrink-0 flex-wrap justify-end gap-2 border-sheet-divider border-t px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          )}
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}
