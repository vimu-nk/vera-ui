import type { ReactElement } from "react";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { MenuItem, MenuLinkItem, MenuSeparator } from "../menu/menu";
import { OverflowMenu } from "../menu-button/menu-button";
import type { RowAction } from "./types";
import { dataTableWords } from "./words";

export type ActionsShown = "always" | "hover";

export interface RowActionsProps<Row> {
  /** The row they belong to. */
  row: Row;
  /** Whose actions these are, for screen readers: "INV-2041". */
  name: string;
  actions: readonly RowAction<Row>[];
  /** Puts every action in the menu, for phone cards. */
  menuOnly?: boolean;
  /**
   * When the buttons show. `hover` keeps the table calm: they come up when the pointer or the
   * keyboard is on the row, and stay in sight on a touch screen. @default "hover"
   */
  show?: ActionsShown;
  className?: string;
}

const mainOf = <Row,>(actions: readonly RowAction<Row>[]): readonly RowAction<Row>[] =>
  actions.filter((action) => action.primary && action.icon && !action.href).slice(0, 2);

/** Out of sight, never out of reach: the pointer, the keyboard and an open menu bring them back. */
const CALM = cn(
  "transition-opacity duration-fast-02 ease-productive-standard reduced-motion:transition-none",
  "opacity-0 pointer-coarse:opacity-100 group-hover/row:opacity-100",
  "group-has-[:focus-visible]/row:opacity-100 has-[[data-popup-open]]:opacity-100",
);

/** An action as a menu item. The More menu and the right-click menu share it. */
export function actionItem<Row>(action: RowAction<Row>, row: Row): ReactElement {
  const icon = action.icon && <Icon icon={action.icon} />;
  return action.href ? (
    <MenuLinkItem key={action.label} href={action.href} icon={icon} tone={action.tone}>
      {action.label}
    </MenuLinkItem>
  ) : (
    <MenuItem
      key={action.label}
      icon={icon}
      tone={action.tone}
      disabled={action.disabled}
      onClick={() => action.onClick?.(row)}
    >
      {action.label}
    </MenuItem>
  );
}

/**
 * What people can do with one row. Up to two main actions are icon buttons and the rest are in
 * the More menu. They show on the row people are on, unless `show="always"`.
 */
export function RowActions<Row>({
  row,
  name,
  actions,
  menuOnly = false,
  show = "hover",
  className,
}: RowActionsProps<Row>): ReactElement | null {
  const words = useWords("dataTable", dataTableWords);
  const main = menuOnly ? [] : mainOf(actions);
  const hides = show === "hover" && !menuOnly;
  const rest = actions.filter((action) => !main.includes(action));
  const safe = rest.filter((action) => action.tone !== "danger");
  const danger = rest.filter((action) => action.tone === "danger");
  if (actions.length === 0) return null;
  const item = (action: RowAction<Row>) => actionItem(action, row);
  return (
    // Main actions start at the same edge in every row, so the icons line up down the column.
    <div className={cn("flex items-center", hides && CALM, className)}>
      {main.map(
        (action) =>
          action.icon && (
            <IconButton
              key={action.label}
              icon={action.icon}
              label={`${action.label} ${name}`}
              tooltip={action.label}
              size="sm"
              variant="ghost"
              disabled={action.disabled}
              onClick={() => action.onClick?.(row)}
            />
          ),
      )}
      {rest.length > 0 && (
        <OverflowMenu
          label={words.actionsFor(name)}
          orientation="vertical"
          size="sm"
          variant="ghost"
          align="end"
          className="ms-auto"
        >
          {safe.map(item)}
          {safe.length > 0 && danger.length > 0 && <MenuSeparator />}
          {danger.map(item)}
        </OverflowMenu>
      )}
    </div>
  );
}

/** How wide the actions column is, for the most buttons any row can have. */
export function actionsWidth(actions: readonly RowAction<never>[]): number {
  const main = mainOf(actions).length;
  return (main + (actions.length > main ? 1 : 0)) * 28 + 16;
}
