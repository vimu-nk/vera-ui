import type { RichNode, RichText } from "./rich-text";

/** A blank in a letter that your app fills in. */
export interface TemplateField {
  id: string;
  /** In Title Case: "Employee Name". */
  label: string;
  /** Puts it under a heading in the list: "Employee", "Contract". */
  group?: string;
}

/** What goes into the blanks, by the `id` of each field. */
export type TemplateValues = Readonly<Record<string, string | null | undefined>>;

const idOf = (node: RichNode) => String(node.attrs?.id ?? "");
const labelOf = (node: RichNode) => String(node.attrs?.label ?? "");

/** The blanks of a text in the order they appear, once each. */
export function fieldsIn(text: RichText | null | undefined): TemplateField[] {
  const found = new Map<string, TemplateField>();
  const walk = (node: RichNode) => {
    if (node.type === "templateField" && !found.has(idOf(node)))
      found.set(idOf(node), { id: idOf(node), label: labelOf(node) });
    node.content?.forEach(walk);
  };
  if (text) walk(text);
  return [...found.values()];
}

/** The blanks that have nothing to put in. */
export const missingFields = (
  text: RichText | null | undefined,
  values: TemplateValues,
): TemplateField[] => fieldsIn(text).filter(({ id }) => !values[id]?.trim());

/**
 * Fills in the blanks and gives back a plain text to send or save. Blanks without a value stay,
 * so check `missing` before anything goes out.
 */
export function fillTemplate(
  text: RichText,
  values: TemplateValues,
): { text: RichText; missing: TemplateField[] } {
  const fill = (node: RichNode): RichNode => {
    const value = node.type === "templateField" ? values[idOf(node)]?.trim() : undefined;
    if (value) return { type: "text", text: value, ...(node.marks && { marks: node.marks }) };
    return node.content ? { ...node, content: node.content.map(fill) } : node;
  };
  return { text: fill(text) as RichText, missing: missingFields(text, values) };
}
