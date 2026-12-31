import { Avatar, announce, Icon, popupMotion, Spinner } from "@vera-ui/react";
import { cn, listboxStyles, useWords } from "@vera-ui/react/kit";
import { Fragment, type ReactElement, useEffect, useLayoutEffect, useRef } from "react";
import { type Store, useStore } from "../lib/store";
import type { OpenList } from "../lib/suggest";
import { richTextEditorWords } from "../words";

const EDGE = 8;

/**
 * The list beside the text cursor: people, blanks, or things to insert. It lives inside the editor
 * and is lifted above the page by the browser, so it also works in a dialog, and the cursor never leaves the text.
 */
export function SuggestList({
  list,
  id,
  textbox,
}: {
  list: Store<OpenList | null>;
  id: string;
  textbox: () => HTMLElement | null;
}): ReactElement | null {
  const words = useWords("richTextEditor", richTextEditorWords);
  const open = useStore(list);
  const box = useRef<HTMLDivElement>(null);
  const styles = listboxStyles();
  const shown = open !== null;
  const count = open?.items.length ?? 0;

  useLayoutEffect(() => {
    if (!shown) return;
    const popup = box.current;
    if (!popup) return;
    popup.showPopover?.();
    const put = () => {
      const at = list.get()?.place();
      if (!at) return;
      const { offsetWidth: width, offsetHeight: height } = popup;
      const page = document.documentElement.clientWidth;
      const below = at.bottom + 6;
      const fits = below + height <= window.innerHeight - EDGE || at.top < height + EDGE;
      const left = Math.max(EDGE, Math.min(page - width - EDGE, at.left - 12));
      popup.style.translate = `${Math.round(left)}px ${Math.round(fits ? below : at.top - height - 6)}px`;
    };
    put();
    const watch = new ResizeObserver(put);
    watch.observe(popup);
    const stop = list.subscribe(() => requestAnimationFrame(put));
    addEventListener("scroll", put, { capture: true, passive: true });
    addEventListener("resize", put);
    return () => {
      watch.disconnect();
      stop();
      removeEventListener("scroll", put, { capture: true });
      removeEventListener("resize", put);
    };
  }, [shown, list]);

  const at = open?.at ?? 0;
  const current = shown && count > 0 ? `${id}-${at}` : undefined;
  useEffect(() => {
    const text = textbox();
    if (!text || !shown) return;
    text.setAttribute("aria-controls", id);
    if (current) text.setAttribute("aria-activedescendant", current);
    if (current) document.getElementById(current)?.scrollIntoView({ block: "nearest" });
    return () => {
      text.removeAttribute("aria-controls");
      text.removeAttribute("aria-activedescendant");
    };
  }, [shown, current, id, textbox]);

  const label = open?.label;
  const loading = open?.loading ?? false;
  useEffect(() => {
    if (!label || loading) return;
    announce(count === 0 ? words.nothingFound : words.found(label, count));
  }, [label, count, loading, words]);

  if (!open) return null;
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only keeps the cursor where it is
    <div
      ref={box}
      popover="manual"
      // The cursor stays in the text while people click.
      onMouseDown={(event) => event.preventDefault()}
      className={cn(
        styles.popup(),
        popupMotion,
        "pointer-events-auto fixed inset-auto top-0 left-0 m-0 max-h-72 max-w-[calc(100vw-1rem)] min-w-0 animate-enter reduced-motion:animate-none",
        open.trigger === "/" ? "w-52" : "w-72",
      )}
    >
      <div id={id} role="listbox" aria-label={open.label}>
        {open.items.map((item, index) => {
          const active = index === at;
          const heading = item.group && item.group !== open.items[index - 1]?.group;
          return (
            <Fragment key={item.id}>
              {heading && (
                <div role="presentation" className={styles.groupLabel()}>
                  {item.group}
                </div>
              )}
              {/* biome-ignore lint/a11y/useKeyWithClickEvents: the keys are pressed in the text */}
              <div
                id={`${id}-${index}`}
                role="option"
                tabIndex={-1}
                aria-selected={active}
                data-highlighted={active ? "" : undefined}
                onPointerMove={() => {
                  const now = list.get();
                  if (now && now.at !== index) list.set({ ...now, at: index });
                }}
                onClick={() => open.choose(item)}
                className={cn(styles.item(), item.description && "py-1")}
              >
                {open.kind === "person" ? (
                  <Avatar
                    name={item.label}
                    image={item.image}
                    size={item.description ? "lg" : "md"}
                    decorative
                  />
                ) : (
                  item.icon && <Icon icon={item.icon} className={styles.itemIcon()} />
                )}
                <span className={styles.itemText()}>
                  <span className="truncate">{item.label}</span>
                  {item.description && (
                    <span className={cn(styles.itemDescription(), "truncate")}>
                      {item.description}
                    </span>
                  )}
                </span>
              </div>
            </Fragment>
          );
        })}
      </div>
      {count === 0 && (
        <p className={cn(styles.empty(), "flex items-center gap-2")}>
          {open.loading ? (
            <>
              <Spinner size="sm" /> {words.searching}
            </>
          ) : open.query ? (
            words.noMatch(open.query)
          ) : (
            words.nothingToChoose
          )}
        </p>
      )}
    </div>
  );
}
