import type { AvatarImage, IconComponent } from "@vera-ui/react";
import type { ReactNode } from "react";
import type { Mention } from "./rich-text";

/** One line in the list that opens while people type. */
export interface MentionItem {
  id: string;
  /** What goes into the text: "Diana Weatherby", "INV-2087". */
  label: string;
  /** A second line: a role, or what the record is about. */
  description?: string;
  /** A photo or a `<Portrait />`, for people. */
  image?: AvatarImage;
  /** For records. */
  icon?: IconComponent;
  /** Where the name leads once the text is saved. */
  href?: string;
}

/** Who or what can be named in a text, and the sign that opens the list. */
export interface MentionSource {
  /** One character: "@" for people, "#" for records. */
  trigger: string;
  /** Names the list: "People", "Invoices". */
  label: string;
  /** The items, or a function that finds them on your server as people type. */
  items:
    | readonly MentionItem[]
    | ((query: string) => readonly MentionItem[] | Promise<readonly MentionItem[]>);
  /** People get an avatar. @default "person" for @, "thing" for everything else */
  kind?: "person" | "thing";
  /** What people see when they point at a name. */
  details?: (mention: Mention) => ReactNode;
}

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Items whose words start with what was typed come first, then items that contain it. */
export function matching<T extends { label: string; description?: string }>(
  items: readonly T[],
  typed: string,
  most = 8,
): T[] {
  const query = plain(typed.trim());
  if (!query) return items.slice(0, most);
  const score = ({ label, description = "" }: T) => {
    const name = plain(label);
    if (name.startsWith(query)) return 0;
    if (name.split(/[\s\-/]+/).some((word) => word.startsWith(query))) return 1;
    if (name.includes(query)) return 2;
    return plain(description).includes(query) ? 3 : 9;
  };
  return items
    .map((item) => ({ item, at: score(item) }))
    .filter(({ at }) => at < 9)
    .sort((a, b) => a.at - b.at)
    .slice(0, most)
    .map(({ item }) => item);
}
