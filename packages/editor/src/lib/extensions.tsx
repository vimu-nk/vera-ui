import { Extension, mergeAttributes, Node } from "@tiptap/core";
import { Image } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder, Selection } from "@tiptap/extensions";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { FieldNode, MentionNode, PictureNode } from "../rich-text-editor/node-views";
import type { richTextEditorWords } from "../words";
import { safeLink } from "./rich-text";
import type { MentionSource } from "./sources";
import type { Store } from "./store";
import { type OpenList, type SuggestSetup, suggestPlugin } from "./suggest";
import type { Uploads } from "./uploads";

/** What people can do in a text. */
export type RichTool =
  | "headings"
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "code"
  | "link"
  | "lists"
  | "checklist"
  | "quote"
  | "code-block"
  | "table"
  | "picture"
  | "divider";

export const ALL_TOOLS: readonly RichTool[] = [
  "headings",
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "link",
  "lists",
  "checklist",
  "quote",
  "code-block",
  "table",
  "picture",
  "divider",
];

/** Things the parts inside the text need from the app, read fresh each time. */
export interface Live {
  mentions: () => readonly MentionSource[];
  uploads: Uploads;
  retry: (id: string) => void;
  words: () => typeof richTextEditorWords;
}

const inlineAtom = (name: string, attribute: string, attrs: readonly string[]) => ({
  name,
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  addAttributes: () =>
    Object.fromEntries(
      attrs.map((attr) => [
        attr,
        {
          default: null,
          parseHTML: (element: HTMLElement) => element.getAttribute(`data-${attr}`),
          renderHTML: (values: Record<string, unknown>) =>
            values[attr] ? { [`data-${attr}`]: values[attr] } : {},
        },
      ]),
    ),
  parseHTML: () => [{ tag: `span[${attribute}]` }],
});

const MentionExtension = Node.create<{ live: Live | null }>({
  ...inlineAtom("mention", "data-mention", ["id", "label", "trigger", "href"]),
  addOptions: () => ({ live: null }),
  renderHTML: ({ node, HTMLAttributes }) => [
    "span",
    mergeAttributes({ "data-mention": "" }, HTMLAttributes),
    `${node.attrs.trigger}${node.attrs.label}`,
  ],
  renderText: ({ node }) => `${node.attrs.trigger}${node.attrs.label}`,
  addNodeView: () => ReactNodeViewRenderer(MentionNode),
});

const FieldExtension = Node.create({
  ...inlineAtom("templateField", "data-template-field", ["id", "label"]),
  // Bold and other marks stay on the words that are filled in.
  marks: "_",
  renderHTML: ({ node, HTMLAttributes }) => [
    "span",
    mergeAttributes({ "data-template-field": "" }, HTMLAttributes),
    `[${node.attrs.label}]`,
  ],
  renderText: ({ node }) => `[${node.attrs.label}]`,
  addNodeView: () => ReactNodeViewRenderer(FieldNode),
});

const PictureExtension = Image.extend<{ live: Live | null }>({
  addOptions() {
    return { ...this.parent?.(), live: null };
  },
  addAttributes: () => ({
    src: { default: null },
    alt: { default: "" },
    size: {
      default: "full",
      parseHTML: (element: HTMLElement) => element.getAttribute("data-size") ?? "full",
      renderHTML: ({ size }: Record<string, unknown>) => ({ "data-size": size }),
    },
    // Set while it is on its way to the server. Never part of the value.
    pending: { default: null, rendered: false },
  }),
  addNodeView: () => ReactNodeViewRenderer(PictureNode),
});

export interface ExtensionSetup {
  tools: readonly RichTool[];
  live: Live;
  list: Store<OpenList | null>;
  suggests: readonly SuggestSetup[];
  placeholder: () => string;
}

export function richExtensions({ tools, live, list, suggests, placeholder }: ExtensionSetup) {
  const has = (tool: RichTool) => tools.includes(tool);
  const off = (tool: RichTool) => (has(tool) ? {} : (false as const));
  return [
    StarterKit.configure({
      heading: has("headings") ? { levels: [2, 3, 4] } : false,
      bold: off("bold"),
      italic: off("italic"),
      underline: off("underline"),
      strike: off("strike"),
      code: off("code"),
      blockquote: off("quote"),
      codeBlock: off("code-block"),
      horizontalRule: off("divider"),
      ...(has("lists") || has("checklist")
        ? {}
        : {
            bulletList: false as const,
            orderedList: false as const,
            listItem: false as const,
            listKeymap: false as const,
          }),
      link: has("link")
        ? {
            openOnClick: false,
            defaultProtocol: "https",
            isAllowedUri: (address) =>
              safeLink(address) !== null || /^[\w-]+(\.[\w-]+)+/.test(address),
            HTMLAttributes: { target: null, rel: null, class: null },
          }
        : false,
      dropcursor: { class: "vera-rich-drop", width: 2, color: false },
    }),
    ...(has("checklist")
      ? [
          TaskList,
          TaskItem.configure({
            nested: true,
            a11y: { checkboxLabel: (node) => node.textContent || live.words().emptyItem },
          }),
        ]
      : []),
    ...(has("table")
      ? [TableKit.configure({ table: { resizable: false, renderWrapper: true } })]
      : []),
    ...(has("picture") ? [PictureExtension.configure({ live })] : []),
    MentionExtension.configure({ live }),
    FieldExtension,
    Placeholder.configure({ placeholder, showOnlyCurrent: true }),
    Selection.configure({ className: "vera-rich-selection" }),
    Extension.create({
      name: "veraSuggest",
      addProseMirrorPlugins() {
        return suggests.map((setup) => suggestPlugin(this.editor, setup, list));
      },
    }),
  ];
}
