import { type RefObject, useEffect, useId, useState } from "react";

interface FieldWords {
  labelledBy?: string;
  describedBy?: string;
  invalid: boolean;
}

/**
 * Takes the label, the help and the error from the Field around an editor. An editor is not an
 * input, so the browser does not link them by itself.
 */
export function useFieldWords(root: RefObject<HTMLElement | null>, focus: () => void): FieldWords {
  const id = useId();
  const [words, setWords] = useState<FieldWords>({ invalid: false });
  // biome-ignore lint/correctness/useExhaustiveDependencies: focus is only called on a click
  useEffect(() => {
    const field = root.current?.closest<HTMLElement>("[data-vera-field]");
    if (!field) return;
    const read = () => {
      const label = field.querySelector<HTMLElement>("[data-vera-field-label]");
      if (label && !label.id) label.id = `${id}-label`;
      const about = [...field.children].filter(
        (each): each is HTMLElement =>
          each instanceof HTMLElement &&
          each !== label &&
          !each.contains(root.current) &&
          Boolean(each.id),
      );
      const next = {
        labelledBy: label?.id,
        describedBy: about.map((each) => each.id).join(" ") || undefined,
        invalid: field.hasAttribute("data-invalid"),
      };
      setWords((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
    };
    read();
    const watch = new MutationObserver(read);
    watch.observe(field, { attributes: true, attributeFilter: ["data-invalid"], childList: true });
    const label = field.querySelector<HTMLElement>("[data-vera-field-label]");
    label?.addEventListener("click", focus);
    return () => {
      watch.disconnect();
      label?.removeEventListener("click", focus);
    };
  }, [root, id]);
  return words;
}
