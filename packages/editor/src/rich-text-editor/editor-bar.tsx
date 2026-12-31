import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import {
  CaretDown,
  CodeBlock,
  ImageSquare,
  LinkSimple,
  ListBullets,
  ListChecks,
  ListNumbers,
  Minus,
  Plus,
  Quotes,
  Table,
  TextAa,
} from "@phosphor-icons/react";
import type { Editor } from "@tiptap/core";
import {
  Button,
  Icon,
  type IconComponent,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSubmenu,
  MenuSubmenuTrigger,
  MenuTrigger,
  Toolbar,
  type ToolbarAction,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  Tooltip,
  toggleButtonStyles,
} from "@vera-ui/react";
import { cn, ToggleIcon, useWords } from "@vera-ui/react/kit";
import {
  Fragment,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { RichTool } from "../lib/extensions";
import type { Insert } from "../lib/suggest";
import { intoText, useLive } from "../lib/use-live";
import { richTextEditorWords } from "../words";
import { run } from "./strips";
import { TableSize } from "./table-size";
import { BLOCKS, type Block, setBlock, useBlock, useTools } from "./tools";

/** How the bar looks right now, for a control of its own. */
export interface BarLook {
  /** There is little room, so controls show their icon only. */
  narrow: boolean;
  /** There is no Insert button beside it. */
  alone: boolean;
}

/** A button in the bar that opens a menu. */
export function DropButton({
  label,
  icon,
  shortcut,
  on = false,
  className,
  children,
}: {
  /** Names it, and shows as a tooltip when there is an icon. */
  label: string;
  icon?: IconComponent;
  shortcut?: readonly string[];
  /** Something in its menu is on where the cursor is. */
  on?: boolean;
  className?: string;
  children?: ReactNode;
}): ReactElement {
  const trigger = (
    <MenuTrigger
      render={
        <BaseToolbar.Button
          render={
            <Button
              variant="ghost"
              size="sm"
              aria-label={label}
              startIcon={icon && <Icon icon={icon} />}
              endIcon={<Icon icon={CaretDown} weight="bold" size={12} />}
              className={cn(
                "font-normal",
                on &&
                  "border-toggle-border-pressed bg-toggle-background-pressed text-toggle-text-pressed [&_svg]:text-toggle-text-pressed",
                className,
              )}
            />
          }
        />
      }
    >
      {children}
    </MenuTrigger>
  );
  if (!icon) return trigger;
  return (
    <Tooltip content={label} shortcut={shortcut}>
      {trigger}
    </Tooltip>
  );
}

/**
 * Whether the tools need more room than there is. It is measured and not asked of the page, because
 * an editor can be narrow on a wide screen, and words are longer in some languages.
 */
function useNarrow(): [RefObject<HTMLDivElement | null>, boolean] {
  const row = useRef<HTMLDivElement>(null);
  const needed = useRef(0);
  const [narrow, setNarrow] = useState(false);
  const measure = useCallback(() => {
    const bar = row.current;
    if (!bar) return;
    if (!narrow && bar.scrollWidth > bar.clientWidth + 1) {
      needed.current = bar.scrollWidth;
      setNarrow(true);
    } else if (narrow && bar.clientWidth >= needed.current) setNarrow(false);
  }, [narrow]);
  // After every change: the name of the style is longer in a small heading than in plain text.
  useLayoutEffect(measure);
  useEffect(() => {
    if (!row.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(row.current);
    return () => observer.disconnect();
  }, [measure]);
  return [row, narrow];
}

/** Words in a menu that look like what they do. */
const LOOKS: Record<string, string> = {
  bold: "font-semibold",
  italic: "italic",
  underline: "underline underline-offset-2",
  strike: "line-through",
  code: "type-code-01",
};

/**
 * The tools above the text. What people use most stays in sight, and the rest is in three menus:
 * more looks for the words, lists, and things to insert. Where there is little room, bold, italic
 * and link join the menu of looks.
 */
export function EditorBar({
  editor,
  tools,
  inserts,
  onLink,
  onTable,
  end,
}: {
  editor: Editor;
  tools: readonly RichTool[];
  inserts: readonly Insert[];
  onLink: () => void;
  onTable: (columns: number, rows: number) => void;
  /** A control of its own, after the things to insert. */
  end?: (look: BarLook) => ReactNode;
}): ReactElement {
  const words = useWords("richTextEditor", richTextEditorWords);
  const [row, narrow] = useNarrow();
  const actions = useTools({ editor, tools, disabled: false, onLink });
  const block = useBlock(editor);
  const pick = (...ids: string[]) =>
    ids.flatMap((id) => actions.find((action) => action.id === id) ?? []);
  const blocks = BLOCKS.filter(({ tool }) => tools.includes(tool));
  const main = pick("bold", "italic", "link");
  const looks = narrow
    ? pick("bold", "italic", "underline", "strike", "code", "link")
    : pick("underline", "strike", "code");
  const lists = pick("bullets", "numbers");
  const style = words[blocks.find(({ id }) => id === block)?.label ?? "text"];
  // The link asks for its address below the text, and the cursor belongs there.
  const back = () =>
    document.activeElement?.closest("[data-rich-strip]") ? false : editor.view.dom;

  const groups: [string, ReactNode][] = [];
  if (blocks.length > 0)
    groups.push([
      "style",
      <Menu key="style">
        <DropButton label={words.textStyle(style)} className={narrow ? "min-w-0 shrink" : ""}>
          <span className="truncate">{style}</span>
        </DropButton>
        <MenuContent finalFocus={back} className="min-w-56">
          <MenuRadioGroup
            value={block}
            onValueChange={(next) => run(editor, () => setBlock(editor, next as Block))}
          >
            <MenuRadioItem value="text" closeOnClick shortcut={["mod", "alt", "0"]}>
              {words.text}
            </MenuRadioItem>
            {blocks.map(({ id, label, look, keys }) => (
              <MenuRadioItem key={id} value={id} closeOnClick shortcut={keys}>
                <span className={look}>{words[label]}</span>
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuContent>
      </Menu>,
    ]);
  if (main.length + looks.length > 0)
    groups.push([
      "words",
      <Fragment key="words">
        {!narrow && main.map((action) => <Tool key={action.id} action={action} />)}
        {looks.length > 0 && (
          <Menu>
            <DropButton
              label={words.formatting}
              icon={TextAa}
              on={looks.some(({ pressed }) => pressed)}
            />
            <MenuContent finalFocus={back}>
              {looks.map(({ id, label, shortcut, pressed, disabled, onClick }) =>
                id === "link" ? (
                  <MenuItem
                    key={id}
                    icon={<Icon icon={LinkSimple} />}
                    shortcut={shortcut}
                    disabled={disabled}
                    onClick={onClick}
                  >
                    {label}
                  </MenuItem>
                ) : (
                  <MenuCheckboxItem
                    key={id}
                    checked={pressed}
                    closeOnClick
                    shortcut={shortcut}
                    disabled={disabled}
                    onCheckedChange={onClick}
                  >
                    <span className={LOOKS[id]}>{label}</span>
                  </MenuCheckboxItem>
                ),
              )}
            </MenuContent>
          </Menu>
        )}
      </Fragment>,
    ]);
  if (lists.length + inserts.length > 0 || end)
    groups.push([
      "insert",
      <Fragment key="insert">
        {lists.length > 0 && (
          <Menu>
            <DropButton
              label={words.lists}
              icon={lists[1]?.pressed ? ListNumbers : ListBullets}
              on={lists.some(({ pressed }) => pressed)}
            />
            <MenuContent finalFocus={back}>
              {lists.map(({ id, label, shortcut, pressed, onClick }) => (
                <MenuCheckboxItem
                  key={id}
                  checked={pressed}
                  closeOnClick
                  shortcut={shortcut}
                  onCheckedChange={onClick}
                >
                  {label}
                </MenuCheckboxItem>
              ))}
            </MenuContent>
          </Menu>
        )}
        {inserts.length > 0 && (
          <Menu>
            <DropButton label={words.insert} icon={Plus} shortcut={["/"]}>
              {narrow ? undefined : words.insert}
            </DropButton>
            <MenuContent finalFocus={back} className="min-w-44">
              {inserts.map(({ id, label, icon, disabled, choose }) =>
                id === "table" ? (
                  <MenuSubmenu key={id}>
                    <MenuSubmenuTrigger icon={<Icon icon={icon} />} disabled={disabled}>
                      {label}
                    </MenuSubmenuTrigger>
                    <TableSize
                      nested
                      side="inline-end"
                      sideOffset={2}
                      alignOffset={-5}
                      onChoose={onTable}
                    />
                  </MenuSubmenu>
                ) : (
                  <MenuItem
                    key={id}
                    icon={<Icon icon={icon} />}
                    disabled={disabled}
                    onClick={choose}
                  >
                    {label}
                  </MenuItem>
                ),
              )}
            </MenuContent>
          </Menu>
        )}
        {end?.({ narrow, alone: inserts.length === 0 })}
      </Fragment>,
    ]);
  return (
    <Toolbar ref={row} aria-label={words.tools} size="sm">
      {groups.map(([id, group], index) => (
        <Fragment key={id}>
          {index > 0 && !narrow && <ToolbarSeparator />}
          {group}
        </Fragment>
      ))}
      <ToolbarGroup className="ms-auto shrink-0">
        {pick("undo", "redo").map((action) => (
          <Tool key={action.id} action={action} />
        ))}
      </ToolbarGroup>
    </Toolbar>
  );
}

function Tool({ action }: { action: ToolbarAction }): ReactElement {
  const { icon, label, shortcut, pressed, disabled, onClick } = action;
  return (
    <ToolbarButton
      size="sm"
      iconOnly
      tooltip={label}
      shortcut={shortcut}
      disabled={disabled}
      onClick={onClick}
      aria-pressed={pressed}
      data-pressed={pressed ? "" : undefined}
      className={toggleButtonStyles()}
    >
      {icon && (pressed === undefined ? <Icon icon={icon} /> : <ToggleIcon icon={icon} iconOnly />)}
    </ToolbarButton>
  );
}

/** What can go into the text besides words. The Insert button and / offer the same. */
export function useInserts({
  editor,
  tools,
  onTable,
  onPicture,
}: {
  editor: Editor | null;
  tools: readonly RichTool[];
  /** Asks for the size of the table first. */
  onTable: () => void;
  onPicture?: () => void;
}): Insert[] {
  const words = useWords("richTextEditor", richTextEditorWords);
  const inside = useLive(editor, (at) => ({
    table: Boolean(at?.isActive("table")),
    quote: Boolean(at?.isActive("blockquote")),
    code: Boolean(at?.isActive("codeBlock")),
  }));
  if (!editor) return [];
  const all: (Insert & { tool: RichTool })[] = [
    {
      tool: "table",
      id: "table",
      label: words.table,
      icon: Table,
      disabled: inside.table,
      choose: onTable,
    },
    {
      tool: "picture",
      id: "picture",
      label: words.picture,
      icon: ImageSquare,
      choose: () => onPicture?.(),
    },
    {
      tool: "checklist",
      id: "checks",
      label: words.checklist,
      icon: ListChecks,
      choose: () => run(editor, () => intoText(editor).toggleTaskList().run()),
    },
    {
      tool: "quote",
      id: "quote",
      label: words.quote,
      icon: Quotes,
      disabled: inside.quote,
      choose: () => run(editor, () => setBlock(editor, "quote")),
    },
    {
      tool: "code-block",
      id: "code-block",
      label: words.codeBlock,
      icon: CodeBlock,
      disabled: inside.code,
      choose: () => run(editor, () => setBlock(editor, "code")),
    },
    {
      tool: "divider",
      id: "divider",
      label: words.divider,
      icon: Minus,
      choose: () => run(editor, () => intoText(editor).setHorizontalRule().run()),
    },
  ];
  return all.filter(({ tool }) => tools.includes(tool));
}
