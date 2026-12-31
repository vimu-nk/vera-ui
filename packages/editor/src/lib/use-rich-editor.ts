import type { Editor, JSONContent } from "@tiptap/core";
import { useEditor } from "@tiptap/react";
import { announce } from "@vera-ui/react";
import { isImage, useWords } from "@vera-ui/react/kit";
import { type RefObject, useCallback, useEffect, useId, useRef, useState } from "react";
import { richTextEditorWords } from "../words";
import { cleanPaste } from "./clean-paste";
import { type Live, type RichTool, richExtensions } from "./extensions";
import { emptyText, type RichNode, type RichText } from "./rich-text";
import { type MentionSource, matching } from "./sources";
import { Store } from "./store";
import type { Insert, OpenList, SuggestSetup } from "./suggest";
import type { TemplateField } from "./template";
import { type PictureUpload, Uploads } from "./uploads";
import { useFieldWords } from "./use-field-words";
import { intoText, markUsed } from "./use-live";

/** The value people get: without pictures that have not arrived yet. */
export function savedText(editor: Editor): RichText {
  const tidy = (node: RichNode): RichNode[] => {
    if (node.attrs?.pending) return [];
    const { pending: _, ...attrs } = node.attrs ?? {};
    return [
      {
        ...node,
        ...(node.attrs && { attrs }),
        ...(node.content && { content: node.content.flatMap(tidy) }),
      },
    ];
  };
  const saved = (tidy(editor.getJSON() as RichNode)[0] ?? emptyText) as RichText;
  const content = [...(saved.content ?? [])];
  // The editor keeps an empty line under a list or a table, to click into. It is not in the text.
  while (content.length > 1 && content.at(-1)?.type === "paragraph" && !content.at(-1)?.content)
    content.pop();
  return { ...saved, content };
}

export interface RichEditorOptions {
  value?: RichText | null;
  defaultValue?: RichText | null;
  onValueChange?: (value: RichText) => void;
  label?: string;
  placeholder?: string;
  tools: readonly RichTool[];
  mentions?: readonly MentionSource[];
  fields?: readonly TemplateField[];
  /** What / offers on an empty line. */
  inserts?: () => readonly Insert[];
  onUpload?: PictureUpload;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  /** Classes for the text itself. */
  textClass: string;
  size: "md" | "sm";
  onKeyDown?: (event: KeyboardEvent) => boolean;
  /** Files that are dropped or pasted, when they are not pictures for the text. */
  onFiles?: (files: File[]) => void;
}

export interface RichEditorState {
  editor: Editor | null;
  root: RefObject<HTMLDivElement | null>;
  list: Store<OpenList | null>;
  listId: string;
  invalid: boolean;
  addPictures: (files: readonly File[], at?: number) => void;
  textbox: () => HTMLElement | null;
}

/** Everything the Rich Text Editor and the Message Box share. */
export function useRichEditor(options: RichEditorOptions): RichEditorState {
  const words = useWords("richTextEditor", richTextEditorWords);
  const said = useRef(words);
  said.current = words;
  const latest = useRef(options);
  latest.current = options;
  const root = useRef<HTMLDivElement>(null);
  const given = useRef<RichText | null | undefined>(options.value);
  const leaving = useRef(false);
  const listId = useId();
  const helpId = `${listId}-help`;
  const [list] = useState(() => new Store<OpenList | null>(null));
  const [uploads] = useState(() => new Uploads());
  const current = useRef<Editor | null>(null);

  const send = useCallback(
    async (id: string) => {
      const file = uploads.all.get().get(id)?.file;
      const editor = current.current;
      if (!file || !editor) return;
      uploads.mark(id, "busy");
      const place = () => {
        let found: number | null = null;
        editor.state.doc.descendants((node, at) => {
          if (node.attrs.pending === id) found = at;
          return found === null;
        });
        return found as number | null;
      };
      try {
        const sent = await latest.current.onUpload?.(file);
        const { src, alt } =
          typeof sent === "string"
            ? { src: sent, alt: undefined }
            : (sent ?? { src: "", alt: undefined });
        if (!src) throw new Error("The upload gave no address.");
        const at = place();
        if (at === null || editor.isDestroyed) return;
        const node = editor.state.doc.nodeAt(at);
        editor.view.dispatch(
          editor.state.tr
            .setNodeMarkup(at, undefined, {
              ...node?.attrs,
              src,
              alt: node?.attrs.alt || alt || "",
              pending: null,
            })
            .setMeta("addToHistory", false),
        );
        uploads.done(id);
        announce(said.current.uploaded(file.name));
      } catch {
        uploads.mark(id, "failed");
      }
    },
    [uploads],
  );
  const addPictures = useCallback(
    (files: readonly File[], at?: number) => {
      const editor = current.current;
      if (!editor || files.length === 0) return;
      const ids = files.map((file) => uploads.add(file));
      const nodes: JSONContent[] = ids.map((id) => ({ type: "image", attrs: { pending: id } }));
      const chain = intoText(editor);
      (at === undefined ? chain.insertContent(nodes) : chain.insertContentAt(at, nodes)).run();
      for (const id of ids) send(id);
    },
    [uploads, send],
  );

  const [setup] = useState(() => {
    const live: Live = {
      mentions: () => latest.current.mentions ?? [],
      uploads,
      retry: send,
      words: () => said.current,
    };
    const suggests: SuggestSetup[] = (options.mentions ?? []).map(({ trigger }) => ({
      trigger,
      source: () => {
        const source = latest.current.mentions?.find((each) => each.trigger === trigger);
        if (!source) return null;
        const { items, label, kind = trigger === "@" ? "person" : "thing" } = source;
        return {
          label,
          kind,
          find: (query) => (typeof items === "function" ? items(query) : matching(items, query)),
        };
      },
      insert: (editor, range, { id, label, href }) =>
        editor
          .chain()
          .focus()
          .insertContentAt(range, [
            { type: "mention", attrs: { id, label, trigger, href } },
            { type: "text", text: " " },
          ])
          .run(),
    }));
    if (options.fields)
      suggests.push({
        trigger: "{",
        anywhere: true,
        source: () => ({
          label: said.current.fields,
          kind: "thing",
          find: (query) => matching(latest.current.fields ?? [], query, 20),
        }),
        insert: (editor, range, { id, label }) =>
          editor
            .chain()
            .focus()
            .insertContentAt(range, { type: "templateField", attrs: { id, label } })
            .run(),
      });
    if (options.inserts) {
      const ready = () => latest.current.inserts?.().filter(({ disabled }) => !disabled) ?? [];
      suggests.push({
        trigger: "/",
        emptyLine: true,
        source: () =>
          ready().length === 0
            ? null
            : {
                label: said.current.insert,
                kind: "thing",
                find: (query) =>
                  matching(ready(), query, 20).map((item) => ({
                    ...item,
                    group: said.current.insert,
                  })),
              },
        insert: (editor, range, { id }) => {
          const chosen = ready().find((each) => each.id === id);
          editor.chain().focus().deleteRange(range).run();
          chosen?.choose();
        },
      });
    }
    return { live, suggests };
  });

  const around = useFieldWords(root, () => current.current?.commands.focus());
  const invalid = options.invalid ?? around.invalid;
  const attributes = {
    role: "textbox",
    "aria-multiline": "true",
    ...(options.label
      ? { "aria-label": options.label }
      : around.labelledBy
        ? { "aria-labelledby": around.labelledBy }
        : { "aria-label": words.text }),
    "aria-describedby": [around.describedBy, helpId].filter(Boolean).join(" "),
    ...(options.required && { "aria-required": "true" }),
    ...(invalid && { "aria-invalid": "true" }),
    ...(options.disabled && { "aria-disabled": "true" }),
    ...(setup.suggests.length > 0 && { "aria-autocomplete": "list" }),
    "data-size": options.size,
    class: options.textClass,
  };
  const attributesRef = useRef(attributes);
  attributesRef.current = attributes;

  const takeFiles = (files: File[], at?: number) => {
    const { onUpload, onFiles, tools } = latest.current;
    const inline =
      onUpload && tools.includes("picture") ? files.filter((file) => isImage(file)) : [];
    const rest = files.filter((file) => !inline.includes(file));
    addPictures(inline, at);
    if (rest.length > 0) onFiles?.(rest);
    return inline.length > 0 || Boolean(onFiles && rest.length > 0);
  };

  const editor = useEditor({
    // The page can also be drawn on a server, where there is no editor yet.
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: richExtensions({
      tools: options.tools,
      live: setup.live,
      list,
      suggests: setup.suggests,
      placeholder: () => latest.current.placeholder ?? "",
    }),
    content: (options.value ?? options.defaultValue ?? emptyText) as JSONContent,
    editable: !options.disabled,
    autofocus: options.autoFocus ? "end" : false,
    editorProps: {
      attributes: () => attributesRef.current,
      transformPastedHTML: cleanPaste,
      handlePaste: (_, event) => {
        const files = [...(event.clipboardData?.files ?? [])];
        // Word adds a picture of the text beside the text itself.
        if (files.length === 0 || event.clipboardData?.types.includes("text/html")) return false;
        return takeFiles(files);
      },
      handleDrop: (view, event, _, moved) => {
        const files = [...(event.dataTransfer?.files ?? [])];
        if (moved || files.length === 0) return false;
        const at = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        const taken = takeFiles(files, at);
        if (taken) event.preventDefault();
        return taken;
      },
      handleKeyDown: (_, event) => latest.current.onKeyDown?.(event) ?? false,
      handleDOMEvents: {
        // Tab moves inside lists and tables. After Escape it leaves the text, so nobody gets stuck.
        keydown: (_, event) => {
          if (event.key === "Escape" && !list.get()) leaving.current = true;
          else if (event.key !== "Tab" && event.key !== "Shift") leaving.current = false;
          return event.key === "Tab" && leaving.current;
        },
        focus: () => {
          if (current.current) markUsed(current.current);
          return false;
        },
        blur: () => {
          leaving.current = false;
          return false;
        },
      },
    },
    onUpdate: ({ editor: now }) => {
      const next = savedText(now);
      given.current = next;
      latest.current.onValueChange?.(next);
    },
  });
  current.current = editor;

  // A new text from the app replaces what is there. Our own value coming back does not.
  const { value } = options;
  useEffect(() => {
    if (!editor || value === undefined || value === given.current) return;
    const same = JSON.stringify(value) === JSON.stringify(savedText(editor));
    given.current = value;
    if (!same)
      editor.commands.setContent((value ?? emptyText) as JSONContent, { emitUpdate: false });
  }, [editor, value]);
  useEffect(() => {
    editor?.setEditable(!options.disabled, false);
  }, [editor, options.disabled]);
  // The editor reads its attributes again when its view is updated.
  const signature = JSON.stringify(attributes);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the signature stands for all of them
  useEffect(() => {
    if (editor && !editor.isDestroyed) editor.view.setProps({});
  }, [editor, signature]);

  const textbox = useCallback(() => current.current?.view.dom ?? null, []);
  return { editor, root, list, listId, invalid, addPictures, textbox };
}
