import { CaretDown } from "@phosphor-icons/react";
import { type MouseEvent, type ReactElement, useEffect, useRef, useState } from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { focusTarget } from "../lib/focus-target";
import { Marker } from "../lib/marker";
import { prefersReducedMotion } from "../lib/motion";
import { useWords } from "../lib/use-words";
import { Menu, MenuContent, MenuLinkItem, MenuTrigger } from "../menu/menu";
import { onThisPageWords } from "./words";

export interface OnThisPageItem {
  /** The `id` of the heading or section it goes to. */
  id: string;
  label: string;
  /** 2 sits under the one before it. @default 1 */
  level?: 1 | 2;
}

export interface OnThisPageProps {
  /** The page's sections, in order. */
  items: readonly OnThisPageItem[];
  /** @default "On This Page" */
  title?: string;
  /** Space above a section when it is scrolled to, such as a header's height. @default 24 */
  offset?: number;
  /** auto shows a button on phones and a list from tablets up. @default "auto" */
  display?: "auto" | "list" | "button";
  className?: string;
}

/** The part of the page that scrolls the sections, or null for the window. */
function scrollParent(element: HTMLElement | null): HTMLElement | null {
  for (let el = element?.parentElement ?? null; el; el = el.parentElement) {
    if (el === document.body || el === document.documentElement) return null;
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) {
      return el;
    }
  }
  return null;
}

/** Follows the scrolling and says which section is being read. */
function useCurrentSection(
  items: readonly OnThisPageItem[],
  offset: number,
): [string | undefined, (id: string) => void] {
  const [current, setCurrent] = useState(items[0]?.id);
  const held = useRef(0);
  const ids = items.map((item) => item.id).join("\n");

  useEffect(() => {
    const list = ids.split("\n").filter(Boolean);
    const box = scrollParent(document.getElementById(list[0] ?? ""));
    const target: HTMLElement | Window = box ?? window;
    let frame = 0;
    const update = () => {
      frame = 0;
      // While it glides to a chosen section, the ones on the way are skipped.
      if (performance.now() < held.current) return;
      const scroller = box ?? document.documentElement;
      const top = box ? box.getBoundingClientRect().top : 0;
      const atEnd =
        scroller.scrollTop > 0 &&
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
      let found = list[0];
      for (const id of list) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top - top <= offset + 8) found = id;
      }
      setCurrent(atEnd ? list.at(-1) : found);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onEnd = () => {
      held.current = 0;
    };
    update();
    target.addEventListener("scroll", onScroll, { passive: true });
    target.addEventListener("scrollend", onEnd);
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", onScroll);
      target.removeEventListener("scrollend", onEnd);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids, offset]);

  const go = (id: string) => {
    const section = document.getElementById(id);
    if (!section) return;
    const box = scrollParent(section);
    const still = prefersReducedMotion(section);
    held.current = still ? 0 : performance.now() + 900;
    setCurrent(id);
    const from = box ? box.getBoundingClientRect().top - box.scrollTop : -window.scrollY;
    const top = section.getBoundingClientRect().top - from - offset;
    (box ?? window).scrollTo({ top, behavior: still ? "auto" : "smooth" });
    // The keyboard goes there too, so Tab carries on from the section.
    focusTarget(section);
  };
  return [current, go];
}

/**
 * The sections of a long page, down the side. The marker follows what people are reading. On
 * phones it is a button that opens the same list.
 */
export function OnThisPage({
  items,
  title: given,
  offset = 24,
  display = "auto",
  className,
}: OnThisPageProps): ReactElement | null {
  const words = useWords("onThisPage", onThisPageWords);
  const title = given ?? words.title;
  const [current, go] = useCurrentSection(items, offset);
  if (!items.length) return null;
  const jump = (event: MouseEvent, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    go(id);
  };
  return (
    <nav aria-label={title} className={className}>
      {display !== "button" && (
        <div className={cn(display === "auto" && "max-md:hidden")}>
          <div aria-hidden="true" className="pb-2 type-label-01 text-on-this-page-title">
            {title}
          </div>
          <div className="relative border-on-this-page-line border-s">
            <ul className="list-none">
              {items.map((item) => {
                const on = item.id === current;
                return (
                  <li key={item.id} data-nav-current={on || undefined}>
                    <a
                      href={`#${item.id}`}
                      onClick={(event) => jump(event, item.id)}
                      aria-current={on ? "location" : undefined}
                      className={cn(
                        "flex min-h-7 items-center rounded-control py-1 ps-3 pe-2 type-body-compact-01 no-underline outline-none transition-colors duration-fast-02",
                        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                        item.level === 2 && "ps-7",
                        on
                          ? "font-medium text-on-this-page-text-selected"
                          : "text-on-this-page-text hover:text-on-this-page-text-hover",
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
            <Marker
              axis="y"
              watch={current}
              inset={4}
              className="-start-0.5 rounded-full bg-on-this-page-marker"
            />
          </div>
        </div>
      )}
      {display !== "list" && (
        <div className={cn(display === "auto" && "md:hidden")}>
          <Menu>
            <MenuTrigger
              render={
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  className="justify-between"
                  endIcon={<Icon icon={CaretDown} />}
                />
              }
            >
              <span className="min-w-0 truncate">
                <span className="font-normal text-on-this-page-text">{title}: </span>
                {items.find((item) => item.id === current)?.label}
              </span>
            </MenuTrigger>
            <MenuContent finalFocus={false}>
              {items.map((item) => (
                <MenuLinkItem
                  key={item.id}
                  href={`#${item.id}`}
                  closeOnClick
                  onClick={(event) => jump(event, item.id)}
                  className={cn(
                    item.level === 2 && "ps-6",
                    item.id === current && "font-medium text-on-this-page-text-selected",
                  )}
                >
                  {item.label}
                </MenuLinkItem>
              ))}
            </MenuContent>
          </Menu>
        </div>
      )}
    </nav>
  );
}
