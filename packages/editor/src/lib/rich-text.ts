/** Bold, a link and so on. */
export interface RichMark {
  type: string;
  attrs?: Record<string, unknown>;
}

/** One piece of a text: a paragraph, a list, a word. */
export interface RichNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichNode[];
  marks?: RichMark[];
  text?: string;
}

/**
 * A saved text. It is plain data, so your app can store it as JSON, and no HTML from people ever
 * reaches the page.
 */
export interface RichText {
  type: "doc";
  content?: RichNode[];
}

/** A person or a record that is named in a text. */
export interface Mention {
  id: string;
  /** Without the sign in front: "Diana Weatherby". */
  label: string;
  /** The sign that was typed: @ or #. */
  trigger: string;
  href?: string;
}

export const emptyText: RichText = { type: "doc", content: [{ type: "paragraph" }] };

/** Makes a rich text from plain words. An empty line starts a new paragraph. */
export function fromPlainText(words: string): RichText {
  const content = words
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((part): RichNode => {
      const lines = part
        .split("\n")
        .flatMap((line, index): RichNode[] => [
          ...(index > 0 ? [{ type: "hardBreak" }] : []),
          ...(line ? [{ type: "text", text: line }] : []),
        ]);
      return lines.length > 0 ? { type: "paragraph", content: lines } : { type: "paragraph" };
    });
  return { type: "doc", content };
}

const words = (node: RichNode): string => {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  if (node.type === "mention") return `${node.attrs?.trigger ?? "@"}${node.attrs?.label ?? ""}`;
  if (node.type === "templateField") return `[${node.attrs?.label ?? ""}]`;
  if (node.type === "image") return node.attrs?.alt ? `[${node.attrs.alt}]` : "";
  if (node.type === "horizontalRule") return "———";
  return (node.content ?? []).map(words).join("");
};

const HOLDS_BLOCKS = /^(doc|blockquote|bulletList|orderedList|taskList|listItem|taskItem|table)$/;

const lines = (node: RichNode, mark = ""): string => {
  const inside = node.content ?? [];
  if (node.type === "table")
    return inside
      .map((row) => (row.content ?? []).map((cell) => lines(cell).trim()).join("\t"))
      .join("\n");
  if (node.type === "bulletList" || node.type === "orderedList" || node.type === "taskList") {
    const first = Number(node.attrs?.start ?? 1);
    return inside
      .map((item, index) => {
        const sign =
          node.type === "orderedList"
            ? `${first + index}. `
            : node.type === "taskList"
              ? item.attrs?.checked
                ? "[x] "
                : "[ ] "
              : "- ";
        return lines(item, sign);
      })
      .join("\n");
  }
  if (HOLDS_BLOCKS.test(node.type) || /^table(Cell|Header)$/.test(node.type)) {
    const gap = node.type === "doc" ? "\n\n" : "\n";
    const text = inside.map((each) => lines(each)).join(gap);
    return mark ? `${mark}${text.replace(/\n/g, `\n${" ".repeat(mark.length)}`)}` : text;
  }
  return words(node);
};

/** The words alone, for a search index, a notification or an email without formatting. */
export function toPlainText(text: RichText | null | undefined): string {
  return text ? lines(text).trim() : "";
}

/** True when there is nothing to read: no words, no picture, no table. */
export function isEmptyText(text: RichText | null | undefined): boolean {
  const something = (node: RichNode): boolean =>
    (node.type === "text" && Boolean(node.text?.trim())) ||
    /^(image|mention|templateField|table|horizontalRule)$/.test(node.type) ||
    (node.content ?? []).some(something);
  return !text || !something(text);
}

const find = <T>(node: RichNode, pick: (node: RichNode) => T | undefined): T[] => {
  const own = pick(node);
  return [
    ...(own === undefined ? [] : [own]),
    ...(node.content ?? []).flatMap((each) => find(each, pick)),
  ];
};

export const mentionOf = (node: RichNode): Mention => ({
  id: String(node.attrs?.id ?? ""),
  label: String(node.attrs?.label ?? ""),
  trigger: String(node.attrs?.trigger ?? "@"),
  href: node.attrs?.href ? String(node.attrs.href) : undefined,
});

/** Everybody and everything that is mentioned, once each, for example to notify them. */
export function mentionsIn(text: RichText | null | undefined): Mention[] {
  if (!text) return [];
  const all = find(text, (node) => (node.type === "mention" ? mentionOf(node) : undefined));
  return all.filter(
    (each, index) =>
      all.findIndex((one) => one.id === each.id && one.trigger === each.trigger) === index,
  );
}

/**
 * An address that is safe to open, or null. Only web pages, email, phone and pages of the same
 * app pass, so a saved text can never run a script.
 */
export function safeLink(address: unknown): string | null {
  if (typeof address !== "string") return null;
  const link = address.trim();
  if (/^(https?:|mailto:|tel:)/i.test(link)) return link;
  // "//somewhere.com" and "javascript:" both look harmless and are not.
  if (/^(\/(?![/\\])|#|\?)/.test(link)) return link;
  return null;
}

/** A picture may also come from the page itself, while it is being uploaded. */
export const safePicture = (address: unknown): string | null =>
  typeof address === "string" && /^(blob:|data:image\/(png|jpe?g|gif|webp|avif);)/i.test(address)
    ? address
    : /^(mailto|tel):/i.test(String(address))
      ? null
      : safeLink(address);

/** Reads what people type in a link box: "example.com/help" becomes "https://example.com/help". */
export function readAddress(typed: string): string | null {
  const text = typed.trim();
  if (!text || /\s/.test(text)) return null;
  if (/^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(text)) return `mailto:${text}`;
  const known = safeLink(text);
  if (known) return known;
  if (/^[\w-]+(\.[\w-]+)+([/?#:].*)?$/.test(text)) return `https://${text}`;
  return null;
}
