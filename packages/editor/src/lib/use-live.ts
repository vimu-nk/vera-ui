import type { Editor } from "@tiptap/core";
import { useCallback, useMemo, useSyncExternalStore } from "react";

/** Reads something from the editor, and draws again only when what was read is different. */
export function useLive<Value>(editor: Editor, read: (editor: Editor) => Value): Value;
export function useLive<Value>(
  editor: Editor | null,
  read: (editor: Editor | null) => Value,
): Value;
export function useLive<Value>(editor: Editor | null, read: (editor: never) => Value): Value {
  const listen = useCallback(
    (tell: () => void) => {
      editor?.on("transaction", tell);
      return () => void editor?.off("transaction", tell);
    },
    [editor],
  );
  const get = () => JSON.stringify(read(editor as never) ?? null);
  const json = useSyncExternalStore(listen, get, get);
  return useMemo(() => JSON.parse(json) as Value, [json]);
}

const used = new WeakSet<Editor>();
/** Remembers that people have put the cursor somewhere. */
export const markUsed = (editor: Editor): void => void used.add(editor);

/** Back to the text. Before anybody has clicked in it, the cursor goes to the end. */
export const intoText = (editor: Editor): ReturnType<Editor["chain"]> =>
  editor.chain().focus(used.has(editor) ? undefined : "end");
