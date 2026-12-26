import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowLineLeft,
  ArrowLineRight,
  ArrowRight,
  ArrowUUpLeft,
  DotsSixVertical,
  Plus,
  SquaresFour,
  Trash,
} from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { useFlip } from "../lib/flip";
import { hint } from "../lib/hint";
import { prefersReducedMotion } from "../lib/motion";
import { smooth } from "../lib/overlay";
import { scrollerOf } from "../lib/scroller";
import { useStored } from "../lib/stored";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
} from "../menu/menu";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { type BoardItem, type BoardSize, nearestSize, type Placed, pack, SPANS } from "./pack";
import { dashboardBoardWords } from "./words";

export interface BoardCard {
  id: string;
  /** In Title Case: "Cash This Month". */
  title: string;
  /** What it shows, for the list people add cards from. */
  description?: string;
  icon?: IconComponent;
  /** The sizes that make sense for it, the first one being its usual size. @default ["small"] */
  sizes?: readonly BoardSize[];
  /** What is on the card. As a function it can show more on a bigger card. */
  content: ReactNode | ((size: BoardSize) => ReactNode);
  /** At the end of its header, while the board is not being arranged. */
  actions?: ReactNode;
}

export interface DashboardBoardProps {
  /** Names the board, in Title Case: "My Dashboard". */
  label: string;
  /** Every card there is, on the board or not. */
  cards: readonly BoardCard[];
  /** What new people see, and what Reset goes back to. */
  defaultLayout: readonly BoardItem[];
  /** The board now, when your app keeps it: which cards, in order, and how big. */
  layout?: readonly BoardItem[];
  /** Called with the new board after every change. */
  onLayoutChange?: (layout: readonly BoardItem[]) => void;
  /** Remembers the board on this device under this name. Save it on your server to follow people. */
  storageKey?: string;
  /** People can only look. */
  readOnly?: boolean;
  /** Before the buttons of the board: a Period Picker, or when it was updated. */
  toolbar?: ReactNode;
  className?: string;
}

const GAP = 16;
/** The header of a card and its borders. */
const HEADER = 46;
/** What one row counts for while a corner is pulled, and until the cards are measured. */
const ROW = 176;
const EDGE = 56;

const same = (a: readonly BoardItem[], b: readonly BoardItem[]) =>
  a.length === b.length && a.every((item, i) => item.id === b[i]?.id && item.size === b[i]?.size);

/**
 * A dashboard people put together themselves: they drag cards to where they want them, pull a
 * corner to make one bigger, take one off and add another. A card is as tall as what is on it,
 * and cards close up by themselves, so there is no empty space to tidy. Everything also works from a card's menu and the arrow keys,
 * and Reset puts the board back as it was made.
 */
export function DashboardBoard({
  label,
  cards,
  defaultLayout,
  layout,
  onLayoutChange,
  storageKey,
  readOnly = false,
  toolbar,
  className,
}: DashboardBoardProps): ReactElement {
  const words = useWords("dashboardBoard", dashboardBoardWords);
  const [own, setOwn] = useStored<readonly BoardItem[]>(storageKey, defaultLayout);
  const [arranging, setArranging] = useState(false);
  const [before, setBefore] = useState<readonly (readonly BoardItem[])[]>([]);
  const [held, setHeld] = useState<{ id: string; kind: "move" | "size" } | null>(null);
  const [frame, width] = useWidth<HTMLDivElement>();
  const list = useRef<HTMLUListElement>(null);
  const flip = useFlip(list);
  const focusOn = useRef<string | null>(null);
  /** Where the pointer holds the card, and where it is now. */
  const pointer = useRef({ x: 0, y: 0, dx: 0, dy: 0 });
  const helpId = useId();

  const columns = width === 0 || width >= 880 ? 4 : width >= 520 ? 2 : 1;
  const cardOf = (id: string) => cards.find((card) => card.id === id);
  const items = (layout ?? own).filter((item) => cardOf(item.id));
  /** How tall the content of each card is. */
  const [tall, setTall] = useState<Readonly<Record<string, number>>>({});
  const { placed, height } = pack(items, columns, GAP, (item) => {
    const own = tall[item.id];
    const rows = SPANS[item.size][1];
    return own === undefined ? rows * ROW + (rows - 1) * GAP : own + HEADER;
  });
  const others = cards.filter((card) => !items.some((item) => item.id === card.id));
  const now = useRef({ items, placed });
  now.current = { items, placed };

  const write = (next: readonly BoardItem[]) => {
    if (layout === undefined) setOwn(next);
    onLayoutChange?.(next);
  };
  const change = (next: readonly BoardItem[]) => {
    setBefore((all) => [...all, now.current.items]);
    write(next);
  };
  const plain = (all: readonly Placed[]): BoardItem[] => all.map(({ id, size }) => ({ id, size }));

  const moved = (id: string, to: number): BoardItem[] | null => {
    const all = plain(now.current.placed);
    const from = all.findIndex((item) => item.id === id);
    const goal = Math.max(0, Math.min(all.length - 1, to));
    const [item] = all.splice(from, 1);
    if (!item || goal === from) return null;
    all.splice(goal, 0, item);
    return all;
  };
  const move = (id: string, to: number) => {
    const next = moved(id, to);
    if (!next) return;
    focusOn.current = id;
    change(next);
    const at = next.findIndex((item) => item.id === id);
    announce(words.moved(cardOf(id)?.title ?? "", at + 1, next.length));
  };
  const resize = (id: string, size: BoardSize) => {
    change(now.current.items.map((item) => (item.id === id ? { ...item, size } : { ...item })));
    announce(words.resized(cardOf(id)?.title ?? "", words[size]));
  };
  const remove = (id: string) => {
    const index = placed.findIndex((item) => item.id === id);
    focusOn.current = placed[index + 1]?.id ?? placed[index - 1]?.id ?? null;
    change(plain(placed).filter((item) => item.id !== id));
    announce(words.removed(cardOf(id)?.title ?? ""));
  };
  const add = (card: BoardCard) => {
    change([...plain(placed), { id: card.id, size: card.sizes?.[0] ?? "small" }]);
    announce(words.added(card.title));
  };
  const undo = () => {
    const last = before[before.length - 1];
    if (!last) return;
    setBefore(before.slice(0, -1));
    write(last);
    announce(words.undone);
  };

  const measure = useCallback(() => {
    const next: Record<string, number> = {};
    for (const el of list.current?.querySelectorAll<HTMLElement>("[data-board-body]") ?? [])
      next[el.dataset.boardBody ?? ""] = Math.ceil(el.getBoundingClientRect().height);
    setTall((was) =>
      Object.entries(next).every(([id, by]) => was[id] === by) ? was : { ...was, ...next },
    );
  }, []);
  // Before people see it, so a card never shows at the wrong height first.
  useLayoutEffect(measure);
  const onBoard = placed.map((item) => item.id).join(" ");
  // biome-ignore lint/correctness/useExhaustiveDependencies: again when other cards are on it
  useEffect(() => {
    if (!list.current || typeof ResizeObserver === "undefined") return;
    // Content can also grow later: when it has loaded, or when people open something in it.
    const observer = new ResizeObserver(measure);
    for (const el of list.current.querySelectorAll("[data-board-body]")) observer.observe(el);
    return () => observer.disconnect();
  }, [measure, onBoard]);

  /** Keeps the card under the pointer while its place on the board changes beneath it. */
  const follow = () => {
    if (held?.kind !== "move") return;
    const slot = list.current?.querySelector<HTMLElement>(`[data-flip="${CSS.escape(held.id)}"]`);
    const face = slot?.firstElementChild as HTMLElement | null | undefined;
    if (!slot || !face || !list.current) return;
    const box = list.current.getBoundingClientRect();
    const { x, y, dx, dy } = pointer.current;
    face.style.translate = `${x - dx - box.left - slot.offsetLeft}px ${y - dy - box.top - slot.offsetTop}px`;
  };
  useLayoutEffect(() => {
    follow();
    const id = focusOn.current;
    if (!id || held) return;
    focusOn.current = null;
    list.current
      ?.querySelector<HTMLElement>(`[data-flip="${CSS.escape(id)}"] [data-board-handle]`)
      ?.focus({ preventScroll: true });
  });

  /** True for the press that ends a drag, which should not open the menu. */
  const ended = useRef(0);
  const start = (event: ReactPointerEvent, id: string, kind: "move" | "size") => {
    if (event.button !== 0 || !list.current) return;
    const slot = list.current.querySelector<HTMLElement>(`[data-flip="${CSS.escape(id)}"]`);
    if (!slot) return;
    const from = slot.getBoundingClientRect();
    const origin = { x: event.clientX, y: event.clientY };
    const start = now.current.items;
    const scroller = scrollerOf(list.current);
    const sizes = cardOf(id)?.sizes ?? ["small"];
    let on = false;
    let last: string | null = null;
    let raf = 0;
    pointer.current = { ...origin, dx: origin.x - from.left, dy: origin.y - from.top };

    const place = () => {
      const { x, y } = pointer.current;
      const box = list.current?.getBoundingClientRect();
      if (!box) return;
      if (kind === "size") {
        const cell = (box.width + GAP) / columns;
        const at = list.current?.querySelector<HTMLElement>(`[data-flip="${CSS.escape(id)}"]`);
        if (!at) return;
        const w = Math.max(1, Math.round((x - box.left - at.offsetLeft) / cell));
        const h = Math.max(1, Math.round((y - box.top - at.offsetTop) / (ROW + GAP)));
        const size = nearestSize(sizes, columns === 4 ? w : w * (4 / columns), h);
        const current = now.current.items.find((item) => item.id === id);
        if (current && current.size !== size)
          write(now.current.items.map((item) => (item.id === id ? { ...item, size } : item)));
        return;
      }
      const over = now.current.placed.find((item) => {
        const el = list.current?.querySelector<HTMLElement>(`[data-flip="${CSS.escape(item.id)}"]`);
        if (!el) return false;
        const left = box.left + el.offsetLeft;
        const top = box.top + el.offsetTop;
        return x >= left && x < left + el.offsetWidth && y >= top && y < top + el.offsetHeight;
      });
      // Change places once for each card it comes over, or two cards would keep swapping.
      const target = !over || over.id === id ? null : over.id;
      if (target && target !== last) {
        const next = moved(
          id,
          now.current.placed.findIndex((item) => item.id === target),
        );
        if (next) {
          flip(id);
          write(next);
        }
      }
      last = target;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== event.pointerId) return;
      pointer.current.x = e.clientX;
      pointer.current.y = e.clientY;
      if (!on) {
        if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) < 5) return;
        on = true;
        setHeld({ id, kind });
        if (kind === "move") raf = requestAnimationFrame(creep);
      }
      e.preventDefault();
      if (kind === "move") followRef.current();
      place();
    };
    // Near the top or the bottom the page scrolls along.
    const creep = () => {
      raf = requestAnimationFrame(creep);
      const box = scroller?.getBoundingClientRect();
      const top = Math.max(0, box?.top ?? 0);
      const bottom = Math.min(innerHeight, box?.bottom ?? innerHeight);
      const { y } = pointer.current;
      const by = y < top + EDGE ? -10 : y > bottom - EDGE ? 10 : 0;
      if (by === 0) return;
      (scroller ?? window).scrollBy({ top: by, behavior: "instant" });
      followRef.current();
      place();
    };
    const stop = (e: PointerEvent | globalThis.KeyboardEvent) => {
      if (e instanceof globalThis.KeyboardEvent && e.key !== "Escape") return;
      if (e instanceof PointerEvent && e.pointerId !== event.pointerId) return;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("keydown", stop, true);
      if (!on) return;
      ended.current = Date.now();
      const face = list.current?.querySelector<HTMLElement>(`[data-flip="${CSS.escape(id)}"] > *`);
      if (face?.style.translate) {
        const was = face.style.translate;
        face.style.translate = "";
        if (!prefersReducedMotion(face))
          face.animate([{ translate: was }, { translate: "0 0" }], {
            duration: smooth.ms,
            easing: smooth.easing,
          });
      }
      if (e.type === "pointerup") {
        if (!same(start, now.current.items)) setBefore((all) => [...all, start]);
      } else {
        // Escape puts everything back as it was.
        e.preventDefault();
        e.stopPropagation();
        write(start);
      }
      setHeld(null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("keydown", stop, true);
  };
  const followRef = useRef(follow);
  followRef.current = follow;

  const addCard = others.length > 0 && (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" startIcon={<Icon icon={Plus} />} />}>
        {words.addCard}
      </PopoverTrigger>
      <PopoverContent title={words.addTitle} align="end" width="lg">
        <ul className="-mx-2 m-0 flex max-h-80 list-none flex-col overflow-y-auto p-0">
          {others.map((card) => (
            <li key={card.id} className="flex items-center gap-3 rounded-control px-2 py-2">
              {card.icon && (
                <Icon icon={card.icon} size="md" className="shrink-0 text-board-handle" />
              )}
              <div className="min-w-0 flex-1">
                <div className="type-body-compact-01 font-medium text-board-title">
                  {card.title}
                </div>
                {card.description && (
                  <div className="type-helper-01 text-board-text">{card.description}</div>
                )}
              </div>
              <Button
                size="sm"
                variant="secondary"
                aria-label={words.addNamed(card.title)}
                onClick={() => add(card)}
              >
                {words.add}
              </Button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );

  return (
    <section aria-label={label} className={cn("flex min-w-0 flex-col gap-4", className)}>
      {(toolbar || !readOnly) && (
        <div className="flex min-h-control-md flex-wrap items-center gap-2">
          <div
            className={cn(
              "flex min-w-0 flex-1 flex-wrap items-center gap-2",
              arranging && "max-md:basis-full",
            )}
          >
            {arranging ? (
              <p id={helpId} className="m-0 type-body-compact-01 text-board-text">
                {words.help}
              </p>
            ) : (
              toolbar
            )}
          </div>
          {!readOnly &&
            (arranging ? (
              <>
                <Button
                  variant="ghost"
                  onClick={undo}
                  disabled={before.length === 0}
                  startIcon={<Icon icon={ArrowUUpLeft} />}
                >
                  {words.undo}
                </Button>
                <Button
                  variant="ghost"
                  disabled={same(items, defaultLayout)}
                  startIcon={<Icon icon={ArrowCounterClockwise} />}
                  onClick={() => {
                    change(defaultLayout);
                    announce(words.wasReset);
                  }}
                >
                  {words.reset}
                </Button>
                {addCard}
                <Button
                  onClick={() => {
                    setArranging(false);
                    setBefore([]);
                  }}
                >
                  {words.done}
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                startIcon={<Icon icon={SquaresFour} />}
                onClick={() => setArranging(true)}
              >
                {words.arrange}
              </Button>
            ))}
        </div>
      )}
      <div ref={frame} className="min-w-0">
        {placed.length === 0 ? (
          <EmptyState title={words.empty} actions={!readOnly && addCard}>
            {words.emptyText}
          </EmptyState>
        ) : (
          <ul
            ref={list}
            aria-label={label}
            style={{ height }}
            className="relative m-0 list-none p-0"
          >
            {placed.map((item, index) => {
              const card = cardOf(item.id);
              if (!card) return null;
              const mine = held?.id === item.id;
              return (
                <li
                  key={item.id}
                  data-flip={item.id}
                  style={{
                    insetInlineStart: `calc((100% + ${GAP}px) * ${item.x / columns})`,
                    width: `calc((100% + ${GAP}px) * ${item.w / columns} - ${GAP}px)`,
                    top: item.top,
                    height: item.height,
                  }}
                  className={cn(
                    "absolute min-w-0 rounded-board",
                    arranging &&
                      "transition-[height] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
                    mine &&
                      "z-(--vera-z-raised) bg-board-slot-background outline-2 -outline-offset-2 outline-dashed outline-board-slot-border",
                  )}
                >
                  <CardFace
                    card={card}
                    item={item}
                    index={index}
                    count={placed.length}
                    arranging={arranging}
                    held={mine ? held.kind : null}
                    onMoveStart={(event) => start(event, item.id, "move")}
                    onSizeStart={(event) => start(event, item.id, "size")}
                    justDragged={() => Date.now() - ended.current < 80}
                    onMove={(to) => move(item.id, to)}
                    onSize={(size) => resize(item.id, size)}
                    onRemove={() => remove(item.id)}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function CardFace({
  card,
  item,
  index,
  count,
  arranging,
  held,
  onMoveStart,
  onSizeStart,
  justDragged,
  onMove,
  onSize,
  onRemove,
}: {
  card: BoardCard;
  item: BoardItem;
  index: number;
  count: number;
  arranging: boolean;
  held: "move" | "size" | null;
  onMoveStart: (event: ReactPointerEvent) => void;
  onSizeStart: (event: ReactPointerEvent) => void;
  justDragged: () => boolean;
  onMove: (to: number) => void;
  onSize: (size: BoardSize) => void;
  onRemove: () => void;
}): ReactElement {
  const words = useWords("dashboardBoard", dashboardBoardWords);
  const [open, setOpen] = useState(false);
  const handle = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const sizes = card.sizes ?? ["small"];
  const onKeyDown = (event: KeyboardEvent) => {
    if (open) return;
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
    if (!by) return;
    event.preventDefault();
    if (event.shiftKey) {
      const at = sizes.indexOf(item.size) + by;
      const size = sizes[at];
      if (size) onSize(size);
    } else onMove(index + by);
  };
  const go = (name: string, icon: IconComponent, to: number, stay: boolean) => (
    <MenuItem
      icon={<Icon icon={icon} />}
      disabled={to < 0 || to >= count || to === index}
      closeOnClick={!stay}
      onClick={() => onMove(to)}
    >
      {name}
    </MenuItem>
  );
  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        "relative flex h-full min-w-0 flex-col overflow-hidden rounded-board border border-board-border bg-board-background",
        "transition-[border-color,box-shadow] duration-fast-02",
        arranging && "border-board-border-arranging",
        held === "move" && "shadow-dragged",
      )}
    >
      <div
        // The whole header can be dragged with a mouse. Its button is there for everyone else.
        onPointerDown={arranging ? onMoveStart : undefined}
        className={cn(
          "flex h-11 shrink-0 items-center gap-2 ps-4 pe-2",
          arranging && "cursor-grab touch-none select-none ps-1.5 active:cursor-grabbing",
        )}
      >
        {arranging && (
          <button
            ref={handle}
            type="button"
            data-board-handle=""
            aria-label={words.arrangeNamed(card.title)}
            aria-haspopup="menu"
            aria-expanded={open}
            {...hint(words.handle)}
            onKeyDown={onKeyDown}
            onClick={() => {
              if (!justDragged()) setOpen(true);
            }}
            className="inline-flex size-8 shrink-0 cursor-grab items-center justify-center rounded-control text-board-handle outline-none hover:bg-button-ghost-background-hover focus-visible:outline-2 focus-visible:outline-focus active:cursor-grabbing"
          >
            <Icon icon={DotsSixVertical} size="sm" weight="bold" />
          </button>
        )}
        <h3
          id={titleId}
          {...hint(card.title, { whenCut: true })}
          className="m-0 min-w-0 flex-1 truncate type-heading-compact-01 text-board-title"
        >
          {card.title}
        </h3>
        {!arranging && card.actions}
      </div>
      <div data-board-body={card.id} inert={arranging} className="min-w-0 shrink-0 px-4 pb-4">
        {typeof card.content === "function" ? card.content(item.size) : card.content}
      </div>
      {arranging && sizes.length > 1 && (
        <span
          aria-hidden="true"
          onPointerDown={onSizeStart}
          className="absolute end-0 bottom-0 flex size-6 cursor-nwse-resize touch-none items-end justify-end p-1 text-board-handle pointer-coarse:size-9 rtl:cursor-nesw-resize"
        >
          <svg
            viewBox="0 0 10 10"
            aria-hidden="true"
            className="size-2.5 fill-none stroke-current rtl:-scale-x-100"
          >
            <path d="M9 1v5a3 3 0 0 1-3 3H1" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      )}
      {open && (
        <Menu open onOpenChange={(next) => !next && setOpen(false)}>
          <MenuContent
            anchor={handle}
            aria-label={words.arrangeNamed(card.title)}
            finalFocus={() => handle.current}
          >
            {go(words.moveBack, ArrowLeft, index - 1, true)}
            {go(words.moveForward, ArrowRight, index + 1, true)}
            {go(words.moveToStart, ArrowLineLeft, 0, false)}
            {go(words.moveToEnd, ArrowLineRight, count - 1, false)}
            {sizes.length > 1 && (
              <>
                <MenuSeparator />
                <MenuGroup>
                  <MenuGroupLabel>{words.size}</MenuGroupLabel>
                  <MenuRadioGroup
                    value={item.size}
                    onValueChange={(next) => onSize(next as BoardSize)}
                  >
                    {sizes.map((size) => (
                      <MenuRadioItem key={size} value={size}>
                        {words[size]}
                      </MenuRadioItem>
                    ))}
                  </MenuRadioGroup>
                </MenuGroup>
              </>
            )}
            <MenuSeparator />
            <MenuItem tone="danger" icon={<Icon icon={Trash} />} onClick={onRemove}>
              {words.remove}
            </MenuItem>
          </MenuContent>
        </Menu>
      )}
    </article>
  );
}
