import { Plus } from "@phosphor-icons/react";
import { type ReactElement, useEffect, useId, useRef, useState } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { cn, tv, type VariantProps } from "../lib/cn";
import { bouncy } from "../lib/motion";

export const fabStyles = tv({
  slots: {
    root: "z-40 flex flex-col-reverse gap-3",
    main: [
      "relative inline-flex h-control-xl min-w-control-xl cursor-pointer select-none items-center justify-center gap-2",
      "rounded-fab bg-fab-background text-fab-text shadow-overlay",
      "type-body-compact-01 font-semibold whitespace-nowrap",
      "transition-[background-color,scale,translate] duration-fast-02 ease-productive-standard",
      "hover:bg-fab-background-hover active:scale-95 active:bg-fab-background-active",
      "reduced-motion:active:scale-100",
      "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
      "[&_svg]:size-icon-md",
    ],
    scrim: "inset-0 z-30 bg-fab-scrim transition-opacity duration-moderate-01",
    list: "flex flex-col-reverse gap-3",
    action: [
      "flex cursor-pointer items-center gap-3 outline-none",
      "transition-[opacity,translate,scale,visibility] reduced-motion:transition-none",
    ],
    actionLabel: [
      "rounded-control bg-fab-label-background px-2 py-1 type-label-02 text-fab-label-text shadow-raised",
    ],
    actionIcon: [
      "inline-flex size-10 items-center justify-center rounded-fab border border-popover-border bg-fab-action-background text-fab-action-text shadow-overlay",
      "transition-colors duration-fast-02 hover:bg-layer-01-hover",
      "[&_svg]:size-icon-md",
    ],
  },
  variants: {
    showOn: {
      // Phones and small tablets only: wider screens have room for a normal button.
      mobile: { root: "md:hidden" },
      always: {},
    },
    position: {
      fixed: {
        root: "fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))]",
        scrim: "fixed",
      },
      absolute: { root: "absolute end-4 bottom-4", scrim: "absolute" },
    },
    align: {
      end: { root: "items-end", list: "items-end", action: "flex-row" },
      center: {
        root: "items-center end-auto start-1/2 -translate-x-1/2",
        list: "items-center",
        action: "flex-col-reverse gap-1",
      },
    },
    extended: { true: { main: "px-4" }, false: { main: "w-control-xl" } },
  },
  defaultVariants: { showOn: "mobile", position: "fixed", align: "end", extended: false },
});

export interface FabAction {
  /** What it makes or starts, in Title Case: "Leave Request". */
  label: string;
  /** The icon in its circle. */
  icon: IconComponent;
  /** Called on a click. The speed dial closes by itself. */
  onClick?: () => void;
}

export interface FloatingActionButtonProps
  extends Omit<VariantProps<typeof fabStyles>, "extended"> {
  /** What it does, in Title Case ("New Request"). Shown when `extended`, else a screen reader label. */
  label: string;
  /** The icon. A plus suits making something new. @default Plus */
  icon?: IconComponent;
  /** Shows the label beside the icon. Collapse it while people scroll if it hides content. */
  extended?: boolean;
  /** Called on a click, unless it opens a speed dial. */
  onClick?: () => void;
  /** "mobile" shows it on phones and small tablets only. @default "mobile" */
  showOn?: "mobile" | "always";
  /** "fixed" floats over the screen, "absolute" over the nearest positioned parent. @default "fixed" */
  position?: "fixed" | "absolute";
  /** The bottom corner, or the middle of the bottom edge. @default "end" */
  align?: "end" | "center";
  /**
   * Turns it into a speed dial: up to five related actions that spring out above it. The
   * main button then only opens and closes them.
   */
  actions?: readonly FabAction[];
  className?: string;
}

/**
 * The round button that floats over a phone screen for the one main action, such as New
 * Request. Hidden from the `md` breakpoint up by default, where a normal Button in the
 * page header does the job. Keep it to one per screen.
 */
export function FloatingActionButton({
  label,
  icon = Plus,
  extended = false,
  onClick,
  actions,
  showOn,
  position,
  align,
  className,
}: FloatingActionButtonProps): ReactElement {
  const styles = fabStyles({ showOn, position, align, extended });
  const [open, setOpen] = useState(false);
  const listId = useId();
  const mainRef = useRef<HTMLButtonElement>(null);
  const dial = actions && actions.length > 0;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        mainRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const springStyle = {
    transitionTimingFunction: bouncy.easing,
    transitionDuration: `${bouncy.ms}ms`,
  };

  return (
    <>
      {dial && (
        // Dims the screen behind an open speed dial; a tap outside closes it.
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className={styles.scrim({
            class: open ? "opacity-100" : "pointer-events-none opacity-0",
          })}
        />
      )}
      <div className={styles.root({ class: className })}>
        <button
          ref={mainRef}
          type="button"
          aria-label={extended && !dial ? undefined : label}
          aria-expanded={dial ? open : undefined}
          aria-controls={dial ? listId : undefined}
          onClick={() => (dial ? setOpen((value) => !value) : onClick?.())}
          className={styles.main()}
        >
          <span
            className={cn(
              "inline-flex transition-transform reduced-motion:transition-none",
              open && "rotate-45",
            )}
            style={springStyle}
          >
            <Icon icon={icon} weight="bold" />
          </span>
          {extended && <span>{label}</span>}
        </button>
        {dial && (
          <ul id={listId} aria-label={label} inert={!open} className={styles.list()}>
            {actions.slice(0, 5).map((action, index) => (
              <li key={action.label}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    action.onClick?.();
                  }}
                  className={cn(
                    styles.action(),
                    "group",
                    open ? "visible opacity-100" : "invisible translate-y-3 scale-75 opacity-0",
                  )}
                  style={{
                    ...springStyle,
                    // Each action follows the one below it by a moment.
                    transitionDelay: `${(open ? index : actions.length - 1 - index) * 30}ms`,
                  }}
                >
                  <span className={styles.actionLabel()}>{action.label}</span>
                  <span
                    className={cn(
                      styles.actionIcon(),
                      "group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-focus",
                    )}
                  >
                    <Icon icon={action.icon} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
