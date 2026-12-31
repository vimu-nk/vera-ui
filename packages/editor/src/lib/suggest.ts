import type { Editor } from "@tiptap/core";
import { type Plugin, PluginKey } from "@tiptap/pm/state";
import { exitSuggestion, Suggestion, type SuggestionProps } from "@tiptap/suggestion";
import type { IconComponent } from "@vera-ui/react";
import type { MentionItem } from "./sources";
import type { Store } from "./store";

export interface SuggestItem extends MentionItem {
  /** Shown above the first item of each group. */
  group?: string;
}

/** Something that can go into the text, from the Insert button or with /. */
export interface Insert extends SuggestItem {
  icon: IconComponent;
  disabled?: boolean;
  choose: () => void;
}

/** The list that is open right now. */
export interface OpenList {
  trigger: string;
  label: string;
  kind: "person" | "thing";
  query: string;
  items: readonly SuggestItem[];
  loading: boolean;
  /** The one that Enter takes. */
  at: number;
  /** Where the text cursor is. */
  place: () => DOMRect | null;
  choose: (item: SuggestItem) => void;
}

export interface SuggestSetup {
  trigger: string;
  /** May start in the middle of a word, as a blank in a letter does. */
  anywhere?: boolean;
  /** Only opens on a line with nothing else, so "and/or" and dates stay what they are. */
  emptyLine?: boolean;
  /** Read again each time, so the app can change its list. */
  source: () => {
    label: string;
    kind: "person" | "thing";
    find: (query: string) => readonly SuggestItem[] | Promise<readonly SuggestItem[]>;
  } | null;
  insert: (editor: Editor, range: { from: number; to: number }, item: SuggestItem) => void;
}

/** Opens the list when its sign is typed, and gives the arrow keys to it while it is open. */
export function suggestPlugin(
  editor: Editor,
  setup: SuggestSetup,
  list: Store<OpenList | null>,
): Plugin {
  const key = new PluginKey(`vera-suggest-${setup.trigger}`);
  const show = (props: SuggestionProps<SuggestItem, SuggestItem>, at: number) => {
    const source = setup.source();
    if (!source) return;
    // After a space nobody is looking for a name any more, unless one still fits.
    if (!props.loading && props.items.length === 0 && /\s/.test(props.query)) {
      list.set(null);
      return;
    }
    list.set({
      trigger: setup.trigger,
      label: source.label,
      kind: source.kind,
      query: props.query,
      items: props.items,
      loading: props.loading,
      at: Math.min(at, Math.max(0, props.items.length - 1)),
      place: () => props.clientRect?.() ?? null,
      choose: (item) => props.command(item),
    });
  };
  return Suggestion<SuggestItem, SuggestItem>({
    editor,
    pluginKey: key,
    char: setup.trigger,
    allowSpaces: true,
    allowedPrefixes: setup.anywhere ? null : [" ", "\u00a0", "(", "[", '"', "“", "/"],
    decorationClass: "vera-rich-query",
    allow: ({ state, range }) => {
      if (!setup.emptyLine) return true;
      const { parent, parentOffset } = state.doc.resolve(range.from);
      const alone = parentOffset === 0 && range.to - range.from === parent.content.size;
      return alone && parent.type.name === "paragraph" && setup.source() !== null;
    },
    items: async ({ query }) => [...((await setup.source()?.find(query)) ?? [])],
    command: ({ editor: on, range, props }) => setup.insert(on, range, props),
    render: () => ({
      onStart: (props) => show(props, 0),
      onUpdate: (props) => {
        const before = list.get();
        show(props, before && before.query === props.query ? before.at : 0);
      },
      onExit: () => list.set(null),
      onKeyDown: ({ event, view }) => {
        const open = list.get();
        if (!open) return false;
        if (event.key === "Escape") {
          exitSuggestion(view, key);
          list.set(null);
          return true;
        }
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        const many = open.items.length;
        if (step && many > 0) {
          list.set({ ...open, at: (open.at + step + many) % many });
          return true;
        }
        const item = open.items[open.at];
        if ((event.key === "Enter" || event.key === "Tab") && item && !event.shiftKey) {
          open.choose(item);
          return true;
        }
        return false;
      },
    }),
  });
}
