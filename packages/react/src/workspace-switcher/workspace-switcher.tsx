import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { CaretUpDown, Check, MagnifyingGlass } from "@phosphor-icons/react";
import {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import {
  layer,
  phoneSheetPopup,
  phoneSheetPositioner,
  phoneSheetScrim,
  sheetHandle,
} from "../lib/overlay";
import { useWords } from "../lib/use-words";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "../menu/menu";
import { popoverSurface } from "../popover/popover";
import { matchesLabel } from "../side-navigation/nav-list";
import { RailContext } from "../side-navigation/state";
import { popupMotion, Tooltip } from "../tooltip/tooltip";
import { workspaceSwitcherWords } from "./words";

export interface Workspace {
  id: string;
  /** A company, branch, site or project: "New York Plant". */
  label: string;
  /** A quiet second line, such as a plan or a role. */
  description?: string;
  /** A logo of about 24px. Left out, the first letters stand in. */
  logo?: ReactNode;
  /** Heading it is listed under, such as "Branches". */
  group?: string;
}

export interface WorkspaceSwitcherProps {
  /** The places this person may open. */
  workspaces: readonly Workspace[];
  /** The `id` of the one people are in. */
  value: string;
  onValueChange: (id: string) => void;
  /** What these are called, in Title Case: "Company", "Branch". @default "Workspace" */
  label?: string;
  /** Under the list, such as `{ label: "Add Company", icon: Plus }`. */
  actions?: readonly { label: string; icon?: ReactNode; onClick: () => void }[];
  /** Lists longer than this get a search box. @default 7 */
  searchFrom?: number;
  /** Shows only the logo. On by itself in a folded Side Navigation. */
  compact?: boolean;
  className?: string;
}

const initials = (label: string) =>
  label
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");

function Logo({ workspace, large }: { workspace: Workspace; large?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-control bg-switcher-logo-background text-[0.6875rem] font-semibold text-switcher-logo-text",
        large && "size-8 text-[0.8125rem]",
      )}
    >
      {workspace.logo ?? initials(workspace.label)}
    </span>
  );
}

function Names({ workspace }: { workspace: Workspace }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col text-start">
      <span className="truncate type-body-compact-01 font-medium text-switcher-text">
        {workspace.label}
      </span>
      {workspace.description && (
        <span className="truncate type-legal-01 text-switcher-description">
          {workspace.description}
        </span>
      )}
    </span>
  );
}

function Tick() {
  return <Icon icon={Check} size="sm" weight="bold" className="shrink-0 text-interactive" />;
}

const toGroups = (list: readonly Workspace[]) => {
  const groups = new Map<string, Workspace[]>();
  for (const item of list) {
    groups.set(item.group ?? "", [...(groups.get(item.group ?? "") ?? []), item]);
  }
  return [...groups].map(([value, items]) => ({ value, items }));
};

/**
 * Moves between companies, branches or projects without signing out. It shows where people are
 * now, and gets a search box when the list is long. In a folded Side Navigation only the logo
 * stays.
 */
export function WorkspaceSwitcher({
  workspaces,
  value,
  onValueChange,
  label: given,
  actions,
  searchFrom = 7,
  compact,
  className,
}: WorkspaceSwitcherProps): ReactElement | null {
  const words = useWords("workspaceSwitcher", workspaceSwitcherWords);
  const label = given ?? words.label;
  const rail = useContext(RailContext);
  const small = compact ?? rail;
  const [open, setOpen] = useState(false);
  const groups = useMemo(() => toGroups(workspaces), [workspaces]);
  const current = workspaces.find((workspace) => workspace.id === value) ?? workspaces[0];
  if (!current) return null;
  // Two lines of text need more room than one.
  const tall = Boolean(current.description) && !small;

  const triggerProps: ComponentProps<"button"> = {
    className: cn(
      "flex h-10 w-full cursor-pointer select-none items-center gap-2 rounded-switcher border border-switcher-border px-1.5 outline-none",
      "transition-colors duration-fast-02 hover:bg-switcher-background-hover data-[popup-open]:bg-switcher-background-hover",
      "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
      tall && "h-13 gap-2.5 px-2.25",
      small && "w-8 justify-center border-transparent px-0",
      className,
    ),
  };
  const inside = (
    <>
      <span className="sr-only">{label}: </span>
      <Logo workspace={current} large={tall} />
      {small ? (
        <span className="sr-only">{current.label}</span>
      ) : (
        <>
          <Names workspace={current} />
          <Icon icon={CaretUpDown} size="sm" className="shrink-0 text-switcher-icon" />
        </>
      )}
    </>
  );
  const tip = (trigger: ReactElement) => (
    <Tooltip content={words.chosen(label, current.label)} side="right" disabled={!small || open}>
      {trigger}
    </Tooltip>
  );
  const choose = (id: string) => {
    if (id !== value) onValueChange(id);
  };
  const itemClasses = "h-auto min-h-10 gap-2 py-1.5 max-md:h-auto max-md:min-h-12";

  if (workspaces.length <= searchFrom) {
    return (
      <Menu open={open} onOpenChange={setOpen}>
        {tip(
          <MenuTrigger render={<button type="button" />} {...triggerProps}>
            {inside}
          </MenuTrigger>,
        )}
        <MenuContent side={small ? "right" : "bottom"} className="min-w-60">
          {groups.map((group) => (
            <MenuGroup key={group.value}>
              <MenuGroupLabel className={group.value ? undefined : "sr-only"}>
                {group.value || label}
              </MenuGroupLabel>
              {group.items.map((workspace) => (
                <MenuItem
                  key={workspace.id}
                  onClick={() => choose(workspace.id)}
                  className={itemClasses}
                  icon={<Logo workspace={workspace} />}
                >
                  <span className="flex items-center gap-2">
                    <Names workspace={workspace} />
                    {workspace.id === current.id && (
                      <>
                        <Tick />
                        <span className="sr-only">{words.current}</span>
                      </>
                    )}
                  </span>
                </MenuItem>
              ))}
            </MenuGroup>
          ))}
          {actions?.length ? <MenuSeparator /> : null}
          {actions?.map((action) => (
            <MenuItem key={action.label} icon={action.icon} onClick={action.onClick}>
              {action.label}
            </MenuItem>
          ))}
        </MenuContent>
      </Menu>
    );
  }

  return (
    <BaseCombobox.Root
      items={groups}
      value={current}
      open={open}
      onOpenChange={(next) => setOpen(next)}
      onValueChange={(workspace: Workspace | null) => workspace && choose(workspace.id)}
      itemToStringLabel={(workspace: Workspace) => workspace.label}
      isItemEqualToValue={(a: Workspace, b: Workspace) => a.id === b.id}
      filter={(workspace: Workspace, query) => matchesLabel(workspace.label, query)}
      autoHighlight
    >
      {tip(
        <BaseCombobox.Trigger {...triggerProps} aria-label={words.chosen(label, current.label)}>
          {inside}
        </BaseCombobox.Trigger>,
      )}
      <BaseCombobox.Portal>
        <BaseCombobox.Backdrop className={cn(phoneSheetScrim, layer.popover)} />
        <BaseCombobox.Positioner
          side={small ? "right" : "bottom"}
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className={cn(layer.popover, "outline-none", phoneSheetPositioner)}
        >
          <BaseCombobox.Popup
            aria-label={label}
            className={cn(
              popoverSurface,
              "flex max-h-[min(26rem,var(--available-height))] w-72 flex-col",
              popupMotion,
              phoneSheetPopup,
            )}
          >
            <div aria-hidden className={cn(sheetHandle, "mb-0 md:hidden")} />
            <div className="flex shrink-0 items-center gap-2 border-popover-border border-b px-3">
              <Icon icon={MagnifyingGlass} size="sm" className="shrink-0 text-switcher-icon" />
              <BaseCombobox.Input
                aria-label={words.find(label)}
                placeholder={words.find(label)}
                className="h-10 min-w-0 flex-1 bg-transparent type-body-compact-01 text-switcher-text outline-none placeholder:text-command-placeholder max-md:h-12 max-md:type-body-compact-02"
              />
            </div>
            <BaseCombobox.Empty className="px-3 py-4 type-body-compact-01 text-switcher-description empty:hidden">
              {words.noMatches}
            </BaseCombobox.Empty>
            <BaseCombobox.List className="min-h-0 flex-1 scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-none data-[empty]:hidden">
              {(group: { value: string; items: Workspace[] }) => (
                <BaseCombobox.Group key={group.value} items={group.items}>
                  <BaseCombobox.GroupLabel
                    className={cn(
                      "px-2 pt-2 pb-1 type-label-01 text-menu-group-label",
                      !group.value && "sr-only",
                    )}
                  >
                    {group.value || label}
                  </BaseCombobox.GroupLabel>
                  <BaseCombobox.Collection>
                    {(workspace: Workspace) => (
                      <BaseCombobox.Item
                        key={workspace.id}
                        value={workspace}
                        className={cn(
                          "flex min-h-10 cursor-pointer select-none items-center gap-2 rounded-control px-2 py-1.5 outline-none max-md:min-h-12",
                          "data-[highlighted]:bg-menu-item-background-hover",
                        )}
                      >
                        <Logo workspace={workspace} />
                        <Names workspace={workspace} />
                        <BaseCombobox.ItemIndicator>
                          <Tick />
                        </BaseCombobox.ItemIndicator>
                      </BaseCombobox.Item>
                    )}
                  </BaseCombobox.Collection>
                </BaseCombobox.Group>
              )}
            </BaseCombobox.List>
            {actions?.length ? (
              <div className="shrink-0 border-popover-border border-t p-1">
                {actions.map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      action.onClick();
                    }}
                    className={cn(
                      "flex h-control-md w-full cursor-pointer items-center gap-2 rounded-control px-2 type-body-compact-01 text-menu-item-text outline-none max-md:h-control-lg",
                      "hover:bg-menu-item-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                      "[&_svg]:size-icon-sm [&_svg]:text-menu-item-icon",
                    )}
                  >
                    {action.icon}
                    {action.label}
                  </button>
                ))}
              </div>
            ) : null}
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  );
}
