import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { DotsThree } from "@phosphor-icons/react";
import {
  type ComponentProps,
  Fragment,
  type ReactElement,
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button, type ButtonProps } from "../button/button";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuTrigger } from "../menu/menu";
import { ToggleIcon, toggleButtonStyles } from "../toggle-button/toggle-button";
import { Tooltip } from "../tooltip/tooltip";
import { toolbarWords } from "./words";

export interface ToolbarAction {
  /** Names it in your code. Never shown. */
  id: string;
  /** Title Case label: tooltip for icon actions, text for the rest, and the menu entry. */
  label: string;
  /** Its icon. Without one the label shows instead. */
  icon?: IconComponent;
  /** Called on a click, in the bar and in the More menu. */
  onClick?: () => void;
  /** Shown in tooltips and in the More menu. The app handles the keys. */
  shortcut?: readonly string[];
  /** Turns off this action only. */
  disabled?: boolean;
  /** Shows the label next to the icon while there is room. */
  showLabel?: boolean;
  /** For an action that stays on or off, such as Bold. Leave it out for one that just happens. */
  pressed?: boolean;
  /** Red, for delete and other actions that cannot be undone. */
  tone?: "default" | "danger";
  /** Actions with the same group sit together, with a separator between groups. */
  group?: string;
}

export interface ToolbarProps extends Omit<BaseToolbar.Root.Props, "className"> {
  className?: string;
  /** Names the toolbar for screen readers, for example "Invoice Actions". */
  "aria-label"?: string;
  /**
   * Actions to lay out automatically. Those that do not fit move, from the end, into a
   * More menu. Leave it out and pass children to build the toolbar by hand.
   */
  actions?: readonly ToolbarAction[];
  /** Your own control before the actions, such as a menu of text styles. It never folds away. */
  start?: ReactNode;
  /** Label of the More menu button. @default "More Actions" */
  moreLabel?: string;
  /** The height of its controls. @default "md" */
  size?: "sm" | "md" | "lg";
  /** A raised bar with a border, rather than controls on the page. @default false */
  framed?: boolean;
  /** Your own controls, when you build it by hand: ToolbarButton, ToolbarGroup and others. */
  children?: ReactNode;
}

/**
 * A row of controls for the thing on screen: formatting, table tools, map tools. Tab
 * enters it once, then arrow keys move between controls. With `actions`, whatever does
 * not fit folds into a More menu, so it works from phones to wide screens.
 */
export function Toolbar({
  actions,
  start,
  moreLabel,
  size = "md",
  framed = false,
  className,
  children,
  ...rest
}: ToolbarProps): ReactElement {
  const words = useWords("toolbar", toolbarWords);
  return (
    <BaseToolbar.Root
      {...rest}
      className={cn(
        "relative flex min-w-0 items-center gap-1",
        framed && "rounded-container border border-toolbar-border bg-toolbar-background p-1",
        className,
      )}
    >
      {start && (
        <div data-toolbar-start="" className="flex shrink-0 items-center gap-1">
          {start}
        </div>
      )}
      {actions ? (
        <>
          {start && actions.length > 0 && <ToolbarSeparator />}
          <AutoActions actions={actions} moreLabel={moreLabel ?? words.more} size={size} />
        </>
      ) : (
        children
      )}
    </BaseToolbar.Root>
  );
}

/** A set of related controls inside a Toolbar. */
export function ToolbarGroup({
  className,
  ...rest
}: Omit<BaseToolbar.Group.Props, "className"> & { className?: string }): ReactElement {
  return <BaseToolbar.Group {...rest} className={cn("flex items-center gap-1", className)} />;
}

/** A thin line between groups. */
export function ToolbarSeparator({ className, ...rest }: ComponentProps<"div">): ReactElement {
  return (
    <BaseToolbar.Separator
      {...rest}
      className={cn("mx-1 h-5 w-px shrink-0 bg-toolbar-divider", className)}
    />
  );
}

export interface ToolbarButtonProps extends Omit<ButtonProps, "render"> {
  /** Tooltip text, needed for icon-only buttons; also their screen reader label. */
  tooltip?: string;
  shortcut?: readonly string[];
}

/** A Vera Button that joins the toolbar's arrow-key navigation. Ghost style by default. */
export function ToolbarButton({
  tooltip,
  shortcut,
  variant = "ghost",
  iconOnly,
  ...rest
}: ToolbarButtonProps): ReactElement {
  const button = (
    <BaseToolbar.Button
      render={
        <Button
          {...rest}
          variant={variant}
          iconOnly={iconOnly}
          aria-label={iconOnly ? (tooltip ?? rest["aria-label"]) : rest["aria-label"]}
        />
      }
    />
  );
  if (!tooltip) return button;
  return (
    <Tooltip content={tooltip} shortcut={shortcut}>
      {button}
    </Tooltip>
  );
}

const sameGroup = (a?: ToolbarAction, b?: ToolbarAction) => (a?.group ?? "") === (b?.group ?? "");

function AutoActions({
  actions,
  moreLabel,
  size,
}: {
  actions: readonly ToolbarAction[];
  moreLabel: string;
  size: "sm" | "md" | "lg";
}): ReactElement {
  const frame = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(actions.length);

  const measure = useCallback(() => {
    const root = frame.current?.parentElement;
    const row = ruler.current;
    if (!root || !row) return;
    const style = getComputedStyle(root);
    const room =
      root.clientWidth -
      Number.parseFloat(style.paddingLeft) -
      Number.parseFloat(style.paddingRight);
    // What stands before the actions takes its share, with the line and the gaps after it.
    const before = root.querySelector<HTMLElement>(":scope > [data-toolbar-start]");
    const free = before ? room - before.offsetWidth - 17 : room;
    const items = [...row.querySelectorAll<HTMLElement>("[data-ruler-item]")];
    const more = row.querySelector<HTMLElement>("[data-ruler-more]");
    const ends = items.map((item) => item.offsetLeft + item.offsetWidth);
    const last = ends.at(-1) ?? 0;
    if (last <= free) {
      setVisible(items.length);
      return;
    }
    const needed = (more?.offsetWidth ?? 32) + 4;
    let count = 0;
    while (count < ends.length && (ends[count] ?? 0) + needed <= free) count += 1;
    setVisible(count);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when actions or size change.
  useLayoutEffect(measure, [measure, actions, size]);
  useLayoutEffect(() => {
    const root = frame.current?.parentElement;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [measure]);

  const shown = actions.slice(0, visible);
  const folded = actions.slice(visible);

  const row = (list: readonly ToolbarAction[], ruler: boolean) =>
    list.map((action, index) => {
      const separator = index > 0 && !sameGroup(list[index - 1], action);
      const iconOnly = Boolean(action.icon) && !action.showLabel;
      const content = (
        <>
          {action.icon &&
            (action.pressed === undefined ? (
              <Icon icon={action.icon} />
            ) : (
              <ToggleIcon icon={action.icon} iconOnly={iconOnly} />
            ))}
          {!iconOnly && action.label}
        </>
      );
      return (
        <Fragment key={action.id}>
          {separator &&
            (ruler ? <span className="mx-1 h-5 w-px shrink-0" /> : <ToolbarSeparator />)}
          {ruler ? (
            <Button
              data-ruler-item=""
              tabIndex={-1}
              variant="ghost"
              size={size}
              iconOnly={iconOnly}
            >
              {content}
            </Button>
          ) : (
            <ToolbarButton
              variant={action.tone === "danger" ? "danger-quiet" : "ghost"}
              size={size}
              iconOnly={iconOnly}
              tooltip={iconOnly ? action.label : undefined}
              shortcut={action.shortcut}
              disabled={action.disabled}
              onClick={action.onClick}
              aria-pressed={action.pressed}
              data-pressed={action.pressed ? "" : undefined}
              className={toggleButtonStyles()}
            >
              {content}
            </ToolbarButton>
          )}
        </Fragment>
      );
    });

  return (
    <>
      {/* An invisible copy of every action, to measure what fits. */}
      <div
        ref={frame}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0 overflow-hidden"
      >
        <div ref={ruler} inert className="invisible flex w-max items-center gap-1">
          {row(actions, true)}
          <Button data-ruler-more="" tabIndex={-1} variant="ghost" size={size} iconOnly>
            ⋯
          </Button>
        </div>
      </div>
      {row(shown, false)}
      {folded.length > 0 && (
        <>
          {shown.length > 0 && <ToolbarSeparator />}
          <Menu>
            <Tooltip content={moreLabel}>
              <MenuTrigger
                render={
                  <BaseToolbar.Button
                    render={<Button variant="ghost" size={size} iconOnly aria-label={moreLabel} />}
                  />
                }
              >
                <Icon icon={DotsThree} weight="bold" />
              </MenuTrigger>
            </Tooltip>
            <MenuContent align="end">
              {folded.map((action) =>
                action.pressed === undefined ? (
                  <MenuItem
                    key={action.id}
                    icon={action.icon && <Icon icon={action.icon} />}
                    shortcut={action.shortcut}
                    tone={action.tone}
                    disabled={action.disabled}
                    onClick={action.onClick}
                  >
                    {action.label}
                  </MenuItem>
                ) : (
                  <MenuCheckboxItem
                    key={action.id}
                    shortcut={action.shortcut}
                    disabled={action.disabled}
                    checked={action.pressed}
                    closeOnClick
                    onCheckedChange={() => action.onClick?.()}
                  >
                    {action.label}
                  </MenuCheckboxItem>
                ),
              )}
            </MenuContent>
          </Menu>
        </>
      )}
    </>
  );
}
