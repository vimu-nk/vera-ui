import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Check } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { Icon } from "../icon/icon";
import { popupMotion } from "../tooltip/tooltip";
import { cn } from "./cn";

export interface PickerOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface PickerMenuProps {
  options: readonly PickerOption[];
  value: string | null;
  onValueChange: (value: string) => void;
  /** The button that opens the list. Base UI gives it the menu's ARIA and keyboard support. */
  trigger: ReactElement;
  /** Names the list for screen readers. */
  label: string;
  disabled?: boolean;
  /** Side to open on. @default "bottom" */
  side?: "top" | "bottom";
  /** @default "start" */
  align?: "start" | "center" | "end";
  className?: string;
  children?: ReactNode;
}

/**
 * A short styled list that picks one value, used inside other controls (the calendar's month
 * and year, the time list). It is a menu of radio items rather than a Select so that it never
 * joins the surrounding Field and never takes the Field's label. On opening, the chosen value
 * is scrolled into view and focused, so a long list such as years starts at the right place.
 */
export function PickerMenu({
  options,
  value,
  onValueChange,
  trigger,
  label,
  disabled,
  side = "bottom",
  align = "start",
  className,
}: PickerMenuProps): ReactElement {
  const [open, setOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      const checked = popupRef.current?.querySelector<HTMLElement>("[data-checked]");
      if (!checked) return;
      checked.scrollIntoView({ block: "center" });
      checked.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <BaseMenu.Root open={open} onOpenChange={setOpen} disabled={disabled}>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          side={side}
          align={align}
          sideOffset={4}
          collisionPadding={8}
          className="z-(--vera-z-popover) outline-none"
        >
          <BaseMenu.Popup
            ref={popupRef}
            aria-label={label}
            className={cn(
              "max-h-[min(var(--available-height),16rem)] min-w-(--anchor-width) overflow-y-auto overscroll-contain",
              "rounded-menu border border-menu-border bg-menu-background p-1 text-menu-item-text shadow-overlay outline-none",
              popupMotion,
              className,
            )}
          >
            <BaseMenu.RadioGroup
              value={value}
              onValueChange={(next) => {
                onValueChange(String(next));
                setOpen(false);
              }}
            >
              {options.map((option) => (
                <BaseMenu.RadioItem
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  closeOnClick
                  className={cn(
                    "flex h-control-sm w-full cursor-pointer select-none items-center gap-2 rounded-control ps-2 pe-3",
                    "type-body-compact-01 tabular-nums whitespace-nowrap text-menu-item-text outline-none",
                    "data-[highlighted]:bg-menu-item-background-hover data-[checked]:font-semibold",
                    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
                  )}
                >
                  <span className="flex size-icon-sm shrink-0 items-center justify-center">
                    <BaseMenu.RadioItemIndicator>
                      <Icon icon={Check} size={14} weight="bold" className="text-menu-item-icon" />
                    </BaseMenu.RadioItemIndicator>
                  </span>
                  {option.label}
                </BaseMenu.RadioItem>
              ))}
            </BaseMenu.RadioGroup>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}
