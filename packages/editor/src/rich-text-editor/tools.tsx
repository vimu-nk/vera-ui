import {
  ArrowUUpLeft,
  ArrowUUpRight,
  Code,
  ImageSquare,
  LinkSimple,
  ListBullets,
  ListChecks,
  ListNumbers,
  Minus,
  Table,
  TextB,
  TextItalic,
  TextStrikethrough,
  TextUnderline,
} from "@phosphor-icons/react";
import type { Editor } from "@tiptap/core";
import type { ToolbarAction } from "@vera-ui/react";
import { useWords } from "@vera-ui/react/kit";
import type { RichTool } from "../lib/extensions";
import { intoText, useLive } from "../lib/use-live";
import { richTextEditorWords } from "../words";
import { run } from "./strips";

export type Block = "text" | "h2" | "h3" | "h4" | "quote" | "code";

export const BLOCKS: {
  id: Block;
  tool: RichTool;
  label: "heading" | "subheading" | "smallHeading" | "quote" | "codeBlock";
  look: string;
  keys: string[];
}[] = [
  {
    id: "h2",
    tool: "headings",
    label: "heading",
    look: "type-heading-03",
    keys: ["mod", "alt", "2"],
  },
  {
    id: "h3",
    tool: "headings",
    label: "subheading",
    look: "type-heading-02",
    keys: ["mod", "alt", "3"],
  },
  {
    id: "h4",
    tool: "headings",
    label: "smallHeading",
    look: "type-heading-compact-01",
    keys: ["mod", "alt", "4"],
  },
  {
    id: "quote",
    tool: "quote",
    label: "quote",
    look: "border-s-2 border-prose-quote-line ps-2 text-prose-muted",
    keys: ["mod", "shift", "B"],
  },
  {
    id: "code",
    tool: "code-block",
    label: "codeBlock",
    look: "type-code-01",
    keys: ["mod", "alt", "C"],
  },
];

export const setBlock = (editor: Editor, next: Block) => {
  const chain = intoText(editor);
  if (editor.isActive("blockquote") && next !== "quote") chain.lift("blockquote");
  if (next === "text") chain.setParagraph();
  else if (next === "quote") chain.setParagraph().wrapIn("blockquote");
  else if (next === "code") chain.setCodeBlock();
  else chain.setHeading({ level: Number(next[1]) as 2 | 3 | 4 });
  chain.run();
};

/** What kind of paragraph the cursor is in. */
export const useBlock = (editor: Editor): Block =>
  useLive(editor, (at): Block => {
    const level = ([2, 3, 4] as const).find((each) => at.isActive("heading", { level: each }));
    if (level) return `h${level}`;
    return at.isActive("codeBlock") ? "code" : at.isActive("blockquote") ? "quote" : "text";
  });

/** The buttons for what the app allows, with what is on right now. */
export function useTools({
  editor,
  tools,
  disabled,
  onLink,
  onPicture,
  history = true,
}: {
  editor: Editor | null;
  tools: readonly RichTool[];
  disabled: boolean;
  onLink: () => void;
  onPicture?: () => void;
  history?: boolean;
}): ToolbarAction[] {
  const words = useWords("richTextEditor", richTextEditorWords);
  const on = useLive(editor, (at) => ({
    bold: Boolean(at?.isActive("bold")),
    italic: Boolean(at?.isActive("italic")),
    underline: Boolean(at?.isActive("underline")),
    strike: Boolean(at?.isActive("strike")),
    code: Boolean(at?.isActive("code")),
    link: Boolean(at?.isActive("link")),
    bullets: Boolean(at?.isActive("bulletList")),
    numbers: Boolean(at?.isActive("orderedList")),
    checks: Boolean(at?.isActive("taskList")),
    table: Boolean(at?.isActive("table")),
    plain: Boolean(at?.isActive("codeBlock")),
    undo: Boolean(at?.can().undo()),
    redo: Boolean(at?.can().redo()),
  }));
  if (!editor) return [];
  const act = (change: (chain: ReturnType<Editor["chain"]>) => { run: () => boolean }) => () =>
    run(editor, () => change(intoText(editor)).run());
  const has = (tool: RichTool) => tools.includes(tool);
  const all: (ToolbarAction | false)[] = [
    has("bold") && {
      id: "bold",
      group: "words",
      label: words.bold,
      icon: TextB,
      shortcut: ["mod", "B"],
      pressed: on.bold,
      disabled: on.plain,
      onClick: act((chain) => chain.toggleBold()),
    },
    has("italic") && {
      id: "italic",
      group: "words",
      label: words.italic,
      icon: TextItalic,
      shortcut: ["mod", "I"],
      pressed: on.italic,
      disabled: on.plain,
      onClick: act((chain) => chain.toggleItalic()),
    },
    has("underline") && {
      id: "underline",
      group: "words",
      label: words.underline,
      icon: TextUnderline,
      shortcut: ["mod", "U"],
      pressed: on.underline,
      disabled: on.plain,
      onClick: act((chain) => chain.toggleUnderline()),
    },
    has("strike") && {
      id: "strike",
      group: "words",
      label: words.strikethrough,
      icon: TextStrikethrough,
      shortcut: ["mod", "shift", "S"],
      pressed: on.strike,
      disabled: on.plain,
      onClick: act((chain) => chain.toggleStrike()),
    },
    has("code") && {
      id: "code",
      group: "words",
      label: words.code,
      icon: Code,
      shortcut: ["mod", "E"],
      pressed: on.code,
      disabled: on.plain,
      onClick: act((chain) => chain.toggleCode()),
    },
    has("link") && {
      id: "link",
      group: "words",
      label: words.link,
      icon: LinkSimple,
      shortcut: ["mod", "K"],
      pressed: on.link,
      disabled: on.plain,
      onClick: onLink,
    },
    has("lists") && {
      id: "bullets",
      group: "lists",
      label: words.bulletList,
      icon: ListBullets,
      shortcut: ["mod", "shift", "8"],
      pressed: on.bullets,
      onClick: act((chain) => chain.toggleBulletList()),
    },
    has("lists") && {
      id: "numbers",
      group: "lists",
      label: words.numberedList,
      icon: ListNumbers,
      shortcut: ["mod", "shift", "7"],
      pressed: on.numbers,
      onClick: act((chain) => chain.toggleOrderedList()),
    },
    has("checklist") && {
      id: "checks",
      group: "lists",
      label: words.checklist,
      icon: ListChecks,
      shortcut: ["mod", "shift", "9"],
      pressed: on.checks,
      onClick: act((chain) => chain.toggleTaskList()),
    },
    has("table") && {
      id: "table",
      group: "insert",
      label: words.insertTable,
      icon: Table,
      disabled: on.table,
      onClick: act((chain) => chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true })),
    },
    has("picture") &&
      onPicture !== undefined && {
        id: "picture",
        group: "insert",
        label: words.insertPicture,
        icon: ImageSquare,
        onClick: onPicture,
      },
    has("divider") && {
      id: "divider",
      group: "insert",
      label: words.insertDivider,
      icon: Minus,
      onClick: act((chain) => chain.setHorizontalRule()),
    },
    history && {
      id: "undo",
      group: "history",
      label: words.undo,
      icon: ArrowUUpLeft,
      shortcut: ["mod", "Z"],
      disabled: !on.undo,
      onClick: act((chain) => chain.undo()),
    },
    history && {
      id: "redo",
      group: "history",
      label: words.redo,
      icon: ArrowUUpRight,
      shortcut: ["mod", "shift", "Z"],
      disabled: !on.redo,
      onClick: act((chain) => chain.redo()),
    },
  ];
  return all
    .filter((each): each is ToolbarAction => each !== false)
    .map((each) => (disabled ? { ...each, disabled: true } : each));
}
