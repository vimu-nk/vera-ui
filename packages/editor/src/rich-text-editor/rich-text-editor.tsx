import { EditorContent } from "@tiptap/react";
import { Menu } from "@vera-ui/react";
import { cn, useCount, useFieldContext, useWords } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { ALL_TOOLS, type RichTool } from "../lib/extensions";
import type { RichText } from "../lib/rich-text";
import type { MentionSource } from "../lib/sources";
import type { Insert } from "../lib/suggest";
import type { TemplateField } from "../lib/template";
import type { PictureUpload } from "../lib/uploads";
import { intoText, useLive } from "../lib/use-live";
import { savedText, useRichEditor } from "../lib/use-rich-editor";
import { RichTextView } from "../rich-text-view/rich-text-view";
import { richTextEditorWords } from "../words";
import { type BarLook, EditorBar, useInserts } from "./editor-bar";
import { run, Strip } from "./strips";
import { SuggestList } from "./suggest-list";
import { TableSize } from "./table-size";

export interface RichTextEditorProps {
  value?: RichText | null;
  defaultValue?: RichText | null;
  /** The text as plain data. Store it as JSON, and show it with a Rich Text View. */
  onValueChange?: (value: RichText) => void;
  /** Names the box. Leave it out inside a Field, which names it already. */
  label?: string;
  placeholder?: string;
  /** What people can do. By default everything, with pictures only when there is `onUpload`. */
  tools?: readonly RichTool[];
  /** People, records and other things that can be named in the text. */
  mentions?: readonly MentionSource[];
  /** Sends a picture to your server and gives back its address. */
  onUpload?: PictureUpload;
  /** Lines shown when the text is short. @default 5 */
  rows?: number;
  /** After this many lines the text scrolls inside the box. By default the box keeps growing. */
  maxRows?: number;
  /** A soft limit. Shows how many characters are left, and never cuts anything off. */
  maxCount?: number;
  /** Sends the text with a form, as JSON. */
  name?: string;
  /** `sm` suits a side panel or a dialog. @default "md" */
  size?: "md" | "sm";
  disabled?: boolean;
  /** Marks it as wrong. A Field does this by itself. */
  invalid?: boolean;
  required?: boolean;
  /** Puts the cursor in it when it appears. */
  autoFocus?: boolean;
  className?: string;
}

export interface InnerEditorProps extends RichTextEditorProps {
  /** The blanks of a template. */
  fields?: readonly TemplateField[];
  /** A control of its own in the toolbar, after the things to insert. */
  end?: (insert: (field: TemplateField) => void, look: BarLook) => ReactNode;
}

/**
 * Writes longer texts: notices, job descriptions, meeting notes. Typing / on an empty line opens the
 * same list as the Insert button. Tools for a link, a picture or a table fold out at the bottom of
 * the box while the cursor is in one.
 */
export function RichTextEditor(props: RichTextEditorProps): ReactElement {
  return <InnerEditor {...props} />;
}

export function InnerEditor({
  value,
  defaultValue,
  onValueChange,
  label,
  placeholder,
  tools: allowed = ALL_TOOLS,
  mentions,
  onUpload,
  rows = 5,
  maxRows,
  maxCount,
  name,
  size = "md",
  disabled = false,
  invalid: wrong,
  required,
  autoFocus,
  fields,
  end,
  className,
}: InnerEditorProps): ReactElement {
  const words = useWords("richTextEditor", richTextEditorWords);
  const field = useFieldContext();
  const [linking, setLinking] = useState(false);
  /** Where the cursor was when / asked for a table. */
  const [spot, setSpot] = useState<{ getBoundingClientRect: () => DOMRect }>();
  const [sizing, setSizing] = useState(false);
  const offered = useRef<readonly Insert[]>([]);
  const picker = useRef<HTMLInputElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const tools = onUpload ? allowed : allowed.filter((tool) => tool !== "picture");
  const pad = "px-4 py-3";
  const { editor, root, list, listId, invalid, addPictures, textbox } = useRichEditor({
    value,
    defaultValue,
    onValueChange,
    label,
    placeholder: placeholder ?? words.placeholder,
    tools,
    mentions,
    fields,
    inserts: () => offered.current,
    onUpload,
    disabled,
    invalid: wrong,
    required: required ?? field.required,
    autoFocus,
    size,
    textClass: cn("vera-prose vera-rich min-h-[inherit] outline-none", pad),
    onKeyDown: (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k" &&
        tools.includes("link")
      ) {
        event.preventDefault();
        setLinking(true);
        return true;
      }
      if (event.altKey && event.key === "F10") {
        event.preventDefault();
        bar.current?.querySelector<HTMLElement>("button:not(:disabled)")?.focus();
        return true;
      }
      return false;
    },
  });
  const inserts = useInserts({
    editor,
    tools,
    onTable: () => {
      if (!editor) return;
      const { left, top, bottom } = editor.view.coordsAtPos(editor.state.selection.from);
      const at = DOMRect.fromRect({ x: left, y: top, height: bottom - top });
      setSpot({ getBoundingClientRect: () => at });
      setSizing(true);
    },
    onPicture: () => picker.current?.click(),
  });
  offered.current = inserts;
  const insertTable = (cols: number, rows: number) =>
    editor &&
    run(editor, () => intoText(editor).insertTable({ rows, cols, withHeaderRow: true }).run());
  const over = useOver(editor, maxCount);
  // Before the editor is there, the saved text already stands in its place.
  const first = value ?? defaultValue;
  const line = size === "sm" ? 20 : 24;
  return (
    <div ref={root} className={cn("flex w-full min-w-0 flex-col gap-1", className)}>
      {name && <FormValue name={name} editor={editor} first={first} />}
      <div
        className={cn(
          "relative flex min-w-0 flex-col rounded-container border border-input-border bg-input-background",
          "transition-[border-color] duration-fast-02 hover:border-input-border-hover",
          "has-[.vera-rich:focus]:outline-2 has-[.vera-rich:focus]:-outline-offset-1 has-[.vera-rich:focus]:outline-focus",
          (invalid || over < 0) && "border-input-border-invalid",
          disabled && "border-input-border-disabled bg-input-background-disabled",
        )}
      >
        {!disabled && (
          <div
            ref={bar}
            className="sticky top-(--vera-page-top,0px) z-1 rounded-t-[inherit] border-b border-toolbar-divider bg-toolbar-background px-1.5 py-1"
          >
            {editor && (
              <EditorBar
                editor={editor}
                tools={tools}
                inserts={inserts}
                onLink={() => setLinking(true)}
                onTable={insertTable}
                end={
                  end &&
                  ((look) =>
                    end(
                      ({ id, label: name }) =>
                        intoText(editor)
                          .insertContent({ type: "templateField", attrs: { id, label: name } })
                          .run(),
                      look,
                    ))
                }
              />
            )}
            {!editor && <div className="h-control-sm" />}
          </div>
        )}
        <div
          className={cn(
            "min-w-0 cursor-text",
            maxRows && "overflow-y-auto overscroll-contain",
            disabled && "cursor-not-allowed text-input-text-disabled",
          )}
          style={{
            minHeight: rows * line + 24,
            maxHeight: maxRows ? maxRows * line + 24 : undefined,
          }}
        >
          {editor ? (
            <EditorContent editor={editor} className="flex min-h-[inherit] flex-col [&>*]:flex-1" />
          ) : (
            <RichTextView value={first} size={size} readable={false} className={pad} />
          )}
        </div>
        {editor && (
          <Strip editor={editor} linking={linking} onLinking={setLinking} disabled={disabled} />
        )}
        <SuggestList list={list} id={listId} textbox={textbox} />
        <Menu open={sizing} onOpenChange={setSizing}>
          <TableSize anchor={spot} finalFocus={() => editor?.view.dom} onChoose={insertTable} />
        </Menu>
        <span id={`${listId}-help`} className="sr-only">
          {inserts.length > 0 && `${words.helpInsert} `}
          {words.help}
        </span>
        {onUpload && (
          <input
            ref={picker}
            type="file"
            accept="image/*"
            multiple
            hidden
            aria-label={words.choosePictures}
            onChange={(event) => {
              addPictures([...(event.currentTarget.files ?? [])]);
              event.currentTarget.value = "";
            }}
          />
        )}
      </div>
      {maxCount !== undefined && <CharactersLeft left={over} />}
    </div>
  );
}

/** Characters left, or as many below zero as there are too many. */
export function useOver(editor: ReturnType<typeof useRichEditor>["editor"], most?: number): number {
  const count = useLive(
    editor,
    (at) => at?.state.doc.textBetween(0, at.state.doc.content.size, "\n").length ?? 0,
  );
  return most === undefined ? 0 : most - count;
}

export function CharactersLeft({ left }: { left: number }): ReactElement {
  const words = useWords("richTextEditor", richTextEditorWords);
  const write = useCount();
  const many = Math.abs(left);
  const text = (left < 0 ? words.charactersTooMany : words.charactersLeft)(many, write(many));
  const [spoken, setSpoken] = useState("");
  // Screen readers hear it once typing pauses, not on every key.
  useEffect(() => {
    const timer = setTimeout(() => setSpoken(text), 900);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <>
      <p
        className={cn(
          "self-end type-helper-01 tabular-nums",
          left < 0 ? "font-medium text-text-error" : "text-text-secondary",
        )}
      >
        {text}
      </p>
      <span className="sr-only" aria-live="polite">
        {spoken}
      </span>
    </>
  );
}

function FormValue({
  name,
  editor,
  first,
}: {
  name: string;
  editor: ReturnType<typeof useRichEditor>["editor"];
  first?: RichText | null;
}): ReactElement {
  const json = useLive(editor, (at) => (at ? JSON.stringify(savedText(at)) : null));
  return <input type="hidden" name={name} value={json ?? (first ? JSON.stringify(first) : "")} />;
}
