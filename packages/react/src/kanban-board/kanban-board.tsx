import {
  CaretDown,
  CaretLineLeft,
  CaretLineRight,
  ClockCountdown,
  DotsThree,
  Plus,
  Prohibit,
  X,
} from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AvatarGroup, type AvatarGroupPerson } from "../avatar/avatar";
import { Button } from "../button/button";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useFlip } from "../lib/flip";
import { closeHint, hint } from "../lib/hint";
import { prefersReducedMotion } from "../lib/motion";
import { smooth } from "../lib/overlay";
import { useStored } from "../lib/stored";
import { type DateValue, daysBetween, readDate, toDay, useNow } from "../lib/time";
import { useWords, withNode } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { LiveValue } from "../live-value/live-value";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "../menu/menu";
import { justDragged, type Point, trackDrag } from "../schedule/drag";
import type { Saving } from "../schedule/items";
import type { MoveFailure } from "../schedule/pending";
import { PlaceProblem } from "../schedule/problem";
import { scheduleWords } from "../schedule/words";
import { TextInput } from "../text-input/text-input";
import { kanbanBoardWords } from "./words";

export interface KanbanColumn {
  id: string;
  /** In Title Case: "In Progress". */
  title: string;
  /** How many cards it should hold at most. */
  limit?: number;
  /** Cards here are finished, so they are never marked as standing still. */
  done?: boolean;
}

export interface KanbanLane {
  id: string;
  /** In Title Case: "Urgent". */
  title: string;
}

export interface KanbanCard {
  id: string;
  /** The `id` of the column it is in. */
  column: string;
  /** The `id` of the lane it is in, on a board with lanes. */
  lane?: string;
  /** In Title Case, or a sentence people wrote themselves. */
  title: string;
  /** A second line. */
  note?: string;
  /** Why it cannot go on, in a few words: "Waiting for parts". */
  blocked?: string;
  /** When it came into this column. After a few days without a move, the card says so. */
  since?: DateValue;
  /** Who works on it. */
  people?: readonly AvatarGroupPerson[];
}

export interface KanbanMove<Card extends KanbanCard = KanbanCard> {
  /** The card people moved. */
  card: Card;
  /** The `id` of the column it is in now. */
  column: string;
  /** The `id` of the lane it is in now, on a board with lanes. */
  lane: string | undefined;
  /** The card it now stands above. Nothing at the end of the column. */
  before: string | null;
  /** Every card in its new order, with the moved one changed. */
  cards: Card[];
}

export interface KanbanBoardProps<Card extends KanbanCard = KanbanCard> {
  /** Names the board, in Title Case: "Hiring Board". */
  label: string;
  /** The stages, from the first to the last. */
  columns: readonly KanbanColumn[];
  /** In the order they stand in their columns. */
  cards: readonly Card[];
  /** Rows across all columns, such as one for each team. */
  lanes?: readonly KanbanLane[];
  /**
   * Saves a move. When the promise fails, the card goes back and the message of the error is
   * shown. Leave it out for a board people only read.
   */
  onMove?: (move: KanbanMove<Card>) => Saving;
  /** What a full column does with one more card. @default "warn" */
  whenFull?: "warn" | "block";
  /** Opens a card, for example in a Side Panel. */
  onOpen?: (card: Card) => void;
  /** The card that is open now. */
  openId?: string | null;
  /** Adds a card from its title alone, right in the column. */
  onAdd?: (title: string, column: string, lane: string | undefined) => void;
  /** @default "Add Card" */
  addLabel?: string;
  /** Days without a move before a card says so. Zero turns it off. @default 5 */
  stillAfter?: number;
  /** More on a card: tags, a due date, a progress bar. */
  renderCard?: (card: Card) => ReactNode;
  /** More items in the menu of a card. */
  renderMenu?: (card: Card) => ReactNode;
  /** Remembers folded columns and lanes on this device under this name. */
  storageKey?: string;
  className?: string;
}

interface Spot {
  column: string;
  lane: string | undefined;
  /** Between the other cards of the cell. */
  index: number;
}

interface Held<Card> extends Spot {
  card: Card;
  height: number;
  keys?: boolean;
}

const cellOf = (column: string, lane: string | undefined) => `${column}|${lane ?? ""}`;

/**
 * Work on cards that move from column to column. Columns are only as tall as their work, so a
 * crowded one stands out, and a limit shows as notches that fill up. Cards say when they are
 * blocked or have not moved for days. Every move can be made by dragging, with the menu on the
 * card, or with the keyboard.
 */
export function KanbanBoard<Card extends KanbanCard = KanbanCard>({
  label,
  columns,
  cards: given,
  lanes,
  onMove,
  whenFull = "warn",
  onOpen,
  openId,
  onAdd,
  addLabel: givenAdd,
  stillAfter = 5,
  renderCard,
  renderMenu,
  storageKey,
  className,
}: KanbanBoardProps<Card>): ReactElement {
  const words = useWords("kanbanBoard", kanbanBoardWords);
  const shared = useWords("schedule", scheduleWords);
  const addLabel = givenAdd ?? words.addCard;
  const { timeZone } = useFormat();
  const today = toDay(useNow(), timeZone);
  const [folded, setFolded] = useStored<string[]>(storageKey, []);
  const [trial, setTrial] = useState<Card[] | null>(null);
  const [failure, setFailure] = useState<MoveFailure | null>(null);
  const saves = useRef(0);
  const cards = trial ?? given;
  const [held, setHeld] = useState<Held<Card> | null>(null);
  const hold = useRef<Held<Card> | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const still = useFlip(board);
  const landed = useRef<{ id: string; x: number; y: number } | null>(null);
  const helpId = useId();
  const rows: readonly (KanbanLane | undefined)[] = lanes ?? [undefined];
  const shut = (id: string) => folded.includes(id);
  const fold = (id: string) =>
    setFolded(shut(id) ? folded.filter((each) => each !== id) : [...folded, id]);
  const laneOf = (card: Card) =>
    lanes ? (lanes.some((lane) => lane.id === card.lane) ? card.lane : lanes[0]?.id) : undefined;
  const cellCards = (column: string, lane: string | undefined) =>
    cards.filter((card) => card.column === column && laneOf(card) === lane);
  const titleOf = (id: string) => columns.find((each) => each.id === id)?.title ?? "";
  const countIn = (id: string) => cards.filter((card) => card.column === id).length;
  /** What a column says about one more card. */
  const fullFor = (card: Card, id: string) => {
    const column = columns.find((each) => each.id === id);
    if (!column?.limit || card.column === id) return null;
    const next = countIn(id) + 1;
    if (next <= column.limit) return null;
    return whenFull === "block" ? words.isFull(column.title) : words.tooMany(next, column.limit);
  };

  // A card that was let go flies from the hand to its place.
  useLayoutEffect(() => {
    const from = landed.current;
    if (!from) return;
    landed.current = null;
    const el = board.current?.querySelector<HTMLElement>(`[data-flip="${CSS.escape(from.id)}"]`);
    if (!el || prefersReducedMotion(el)) return;
    const to = el.getBoundingClientRect();
    el.animate(
      [
        { translate: `${from.x - to.left}px ${from.y - to.top}px`, zIndex: 5 },
        { translate: "0 0", zIndex: 5 },
      ],
      { duration: smooth.ms, easing: smooth.easing },
    );
  });

  const take = (next: Held<Card> | null) => {
    hold.current = next;
    setHeld(next);
  };

  const move = (card: Card, spot: Spot) => {
    const full = fullFor(card, spot.column);
    if (full && whenFull === "block") {
      announce(shared.notMoved(full), "assertive");
      return;
    }
    const others = cards.filter((each) => each.id !== card.id);
    const cell = others.filter((each) => each.column === spot.column && laneOf(each) === spot.lane);
    const before = cell[spot.index]?.id ?? null;
    const moved = { ...card, column: spot.column, ...(lanes ? { lane: spot.lane } : {}) };
    if (spot.column !== card.column && card.since) moved.since = new Date();
    const last = cell[cell.length - 1];
    const at = before
      ? others.findIndex((each) => each.id === before)
      : last
        ? others.indexOf(last) + 1
        : others.length;
    const next = [...others.slice(0, at), moved, ...others.slice(at)];
    if (
      next.every((each, i) => each.id === cards[i]?.id) &&
      card.column === spot.column &&
      laneOf(card) === spot.lane
    )
      return;
    setFailure(null);
    const to = spot.column === card.column ? undefined : titleOf(spot.column);
    announce(
      `${words.moved(card.title, spot.index + 1, cell.length + 1, to)}${full ? ` ${full}.` : ""}`,
    );
    const fail = (error: unknown) => {
      const reason = error instanceof Error && error.message ? error.message : shared.notSaved;
      setFailure({ title: card.title, words: reason });
      announce(`${shared.isBack(card.title)}. ${reason}`, "assertive");
    };
    const saving = onMove?.({ card, column: spot.column, lane: spot.lane, before, cards: next });
    if (!saving) return;
    saves.current += 1;
    setTrial(next);
    const done = () => {
      saves.current -= 1;
      if (saves.current === 0) setTrial(null);
    };
    saving.then(done, (error) => {
      done();
      fail(error);
    });
  };

  /** The cell and the gap under a pointer. */
  const spotAt = (at: Point, card: Card): Spot | null => {
    const area = board.current;
    if (!area) return null;
    const cells = [...area.querySelectorAll<HTMLElement>("[data-cell]")];
    const box = area.getBoundingClientRect();
    const x = at.x - box.left;
    const y = at.y - box.top;
    // The nearest column, then the nearest lane, so the empty space under a column counts too.
    const far = (from: number, size: number, to: number) =>
      Math.max(from - to, to - from - size, 0);
    let best: HTMLElement | undefined;
    let least = Number.POSITIVE_INFINITY;
    for (const cell of cells) {
      const away =
        far(cell.offsetLeft, cell.offsetWidth, x) * 1000 +
        far(cell.offsetTop, cell.offsetHeight, y);
      if (away < least) {
        least = away;
        best = cell;
      }
    }
    if (!best) return null;
    const column = best.dataset.column ?? "";
    const lane = best.dataset.lane;
    const list = [...best.querySelectorAll<HTMLElement>("[data-card]")].filter(
      (el) => el.dataset.card !== card.id,
    );
    let index = list.findIndex((el) => y < el.offsetTop + el.offsetHeight / 2);
    if (index < 0) index = cellCards(column, lane).filter((each) => each.id !== card.id).length;
    return { column, lane, index };
  };

  const drag = (event: PointerEvent<HTMLElement>, card: Card) => {
    if (!onMove || (event.target as HTMLElement).closest("[data-still]")) return;
    const el = event.currentTarget;
    const from = el.getBoundingClientRect();
    const grab = { x: event.clientX - from.left, y: event.clientY - from.top };
    let ghost: HTMLElement | undefined;
    trackDrag(event, {
      scrolls: () => [scroller.current, document.scrollingElement as HTMLElement],
      onStart: () => {
        closeHint();
        ghost = el.cloneNode(true) as HTMLElement;
        ghost.setAttribute("aria-hidden", "true");
        ghost.setAttribute("inert", "");
        ghost.className = cn(
          el.className,
          "pointer-events-none fixed top-0 left-0 z-(--vera-z-tooltip) m-0 border-kanban-card-border-hover bg-kanban-card-held shadow-dragged",
        );
        ghost.style.width = `${from.width}px`;
        document.body.append(ghost);
        still();
      },
      onMove: (at) => {
        if (ghost) ghost.style.translate = `${at.x - grab.x}px ${at.y - grab.y}px`;
        const spot = spotAt(at, card);
        const now = hold.current;
        if (
          spot &&
          (!now || now.column !== spot.column || now.lane !== spot.lane || now.index !== spot.index)
        )
          take({ ...spot, card, height: from.height });
      },
      onEnd: (dropped, at) => {
        const spot = hold.current;
        ghost?.remove();
        take(null);
        landed.current = { id: card.id, x: at.x - grab.x, y: at.y - grab.y };
        still(card.id);
        if (dropped && spot) move(card, spot);
      },
    });
  };

  const focusOn = (id: string) => {
    setActive(id);
    requestAnimationFrame(() => {
      const el = board.current?.querySelector<HTMLElement>(`[data-title="${CSS.escape(id)}"]`);
      el?.focus({ preventScroll: true });
      el?.closest("li")?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  };

  const press = (event: KeyboardEvent, card: Card) => {
    const { key } = event;
    const now = hold.current;
    const arrow = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[key];
    const sideways = key === "ArrowLeft" || key === "ArrowRight";
    const others = (column: string, lane: string | undefined) =>
      cellCards(column, lane).filter((each) => each.id !== card.id);
    if (key === " " && !now) {
      event.preventDefault();
      if (!onMove) return;
      closeHint();
      const lane = laneOf(card);
      const el = (event.currentTarget as HTMLElement).closest<HTMLElement>("[data-card]");
      take({
        card,
        column: card.column,
        lane,
        index: cellCards(card.column, lane).findIndex((each) => each.id === card.id),
        height: el?.offsetHeight ?? 64,
        keys: true,
      });
      announce(shared.pickedUpToMove, "assertive");
      return;
    }
    if (now?.keys) {
      if (key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        take(null);
        announce(shared.stays(card.title), "assertive");
        focusOn(card.id);
        return;
      }
      if (key === " " || key === "Enter") {
        event.preventDefault();
        const full = fullFor(card, now.column);
        if (full && whenFull === "block") {
          announce(shared.cantGoHere(full), "assertive");
          return;
        }
        take(null);
        move(card, now);
        focusOn(card.id);
        return;
      }
      if (!arrow) return;
      event.preventDefault();
      let { column, lane, index } = now;
      if (sideways) {
        column = columns[columns.findIndex((each) => each.id === column) + arrow]?.id ?? column;
        index = Math.min(index, others(column, lane).length);
      } else if (index + arrow >= 0 && index + arrow <= others(column, lane).length) index += arrow;
      else if (lanes) {
        const next = lanes[lanes.findIndex((each) => each.id === lane) + arrow];
        if (next) {
          lane = next.id;
          index = arrow > 0 ? 0 : others(column, lane).length;
        }
      }
      take({ ...now, column, lane, index });
      const full = fullFor(card, column);
      announce(
        [
          `${titleOf(column)}${lanes ? `, ${lanes.find((each) => each.id === lane)?.title}` : ""}`,
          words.position(index + 1, others(column, lane).length + 1),
          full,
        ]
          .filter(Boolean)
          .join(", "),
        "assertive",
      );
      return;
    }
    if (!arrow) return;
    event.preventDefault();
    const lane = laneOf(card);
    const cell = cellCards(card.column, lane);
    const index = cell.findIndex((each) => each.id === card.id);
    if (!sideways) {
      const inColumn = rows.flatMap((row) => cellCards(card.column, row?.id));
      const next = inColumn[inColumn.findIndex((each) => each.id === card.id) + arrow];
      if (next) focusOn(next.id);
      return;
    }
    for (
      let i = columns.findIndex((each) => each.id === card.column) + arrow;
      i >= 0 && i < columns.length;
      i += arrow
    ) {
      const id = columns[i]?.id ?? "";
      const beside = shut(id) ? [] : cellCards(id, lane);
      const next = beside[Math.min(index, beside.length - 1)];
      if (next) return focusOn(next.id);
    }
  };

  const tabStop =
    active && cards.some((card) => card.id === active && !shut(card.column))
      ? active
      : cards.find((card) => !shut(card.column))?.id;
  const template = columns
    .map((column) => (shut(column.id) ? "2.75rem" : "minmax(var(--kanban-column), 1fr)"))
    .join(" ");

  return (
    <section aria-label={label} className={cn("min-w-0", className)}>
      {failure && (
        <div className="mb-3 flex animate-enter items-center gap-2 reduced-motion:animate-none">
          <PlaceProblem words={[shared.isBack(failure.title), failure.words]} blocked />
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label={shared.dismiss}
            onClick={() => setFailure(null)}
            {...hint(shared.dismiss)}
          >
            <Icon icon={X} />
          </Button>
        </div>
      )}
      <div
        ref={scroller}
        className={cn(
          "overflow-x-auto overscroll-x-contain [--kanban-column:min(17rem,82cqw)] @container",
          !held && "max-md:snap-x max-md:snap-mandatory",
        )}
      >
        <div
          ref={board}
          className="relative isolate grid items-start gap-x-3 pb-2"
          style={{
            gridTemplateColumns: template,
            gridTemplateRows: `auto repeat(${lanes ? lanes.length * 2 - 1 : 0}, auto) 1fr`.replace(
              "repeat(0, auto) ",
              "",
            ),
          }}
        >
          {columns.map((column, i) => {
            const count = countIn(column.id);
            // While a card is in the hand, the count is what it would become.
            const shown =
              count +
              (held && held.card.column !== held.column
                ? Number(held.column === column.id) - Number(held.card.column === column.id)
                : 0);
            const over = column.limit !== undefined && shown > column.limit;
            if (shut(column.id))
              return (
                <button
                  key={column.id}
                  type="button"
                  data-cell={cellOf(column.id, lanes?.[0]?.id)}
                  data-column={column.id}
                  data-lane={lanes?.[0]?.id}
                  onClick={() => fold(column.id)}
                  style={{ gridColumn: i + 1, gridRow: "1 / -1" }}
                  className={cn(
                    "relative z-[1] flex min-h-40 cursor-pointer self-stretch flex-col items-center gap-2 rounded-kanban border py-2.5 outline-none focus-visible:outline-2 focus-visible:outline-focus",
                    "transition-colors duration-fast-02 hover:bg-kanban-card-hover",
                    held?.column === column.id
                      ? "border-kanban-slot-border border-dashed bg-kanban-slot"
                      : "border-transparent bg-kanban-column",
                  )}
                >
                  <span className="sr-only">{words.unfold(column.title, count)}</span>
                  <Icon icon={CaretLineRight} size="sm" className="text-kanban-text" />
                  <span
                    aria-hidden
                    className="type-label-01 font-medium text-kanban-count tabular-nums"
                  >
                    {count}
                  </span>
                  <span
                    aria-hidden
                    className="type-body-compact-01 font-medium text-kanban-title [writing-mode:vertical-rl]"
                  >
                    {column.title}
                  </span>
                </button>
              );
            return (
              <div
                key={column.id}
                style={{ gridColumn: i + 1, gridRow: 1 }}
                className={cn(
                  "group/head snap-center self-stretch px-3 pt-2.5 pb-2 transition-colors duration-fast-02 md:snap-align-none",
                  lanes ? "rounded-kanban" : "rounded-t-kanban",
                  over ? "bg-kanban-column-over" : "bg-kanban-column",
                )}
              >
                <div className="flex h-6 items-center gap-2">
                  <h3
                    className="m-0 truncate type-heading-compact-01 text-kanban-title"
                    {...hint(column.title, { whenCut: true })}
                  >
                    {column.title}
                  </h3>
                  <span
                    className={cn(
                      "type-label-01 tabular-nums",
                      over ? "font-semibold text-kanban-over" : "text-kanban-count",
                    )}
                  >
                    {withNode(
                      (slot) =>
                        column.limit === undefined ? slot : words.ofLimit(slot, column.limit),
                      <LiveValue value={shown} />,
                    )}
                    {over && <span className="sr-only">, {words.overLimit}</span>}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    iconOnly
                    aria-label={words.foldNamed(column.title)}
                    onClick={() => fold(column.id)}
                    className="ms-auto -me-1.5 opacity-0 focus-visible:opacity-100 group-hover/head:opacity-100 pointer-coarse:opacity-100"
                    {...hint(words.fold)}
                  >
                    <Icon icon={CaretLineLeft} />
                  </Button>
                </div>
                {/* The limit as notches: one for each card, and more when there are too many. */}
                {column.limit !== undefined && column.limit <= 24 && (
                  <span aria-hidden className="mt-1.5 flex h-1 gap-0.5">
                    {Array.from({ length: Math.max(column.limit, shown) }, (_, notch) => (
                      <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: notches are their order
                        key={notch}
                        className={cn(
                          "flex-1 rounded-full transition-colors duration-moderate-01",
                          notch >= (column.limit ?? 0)
                            ? "bg-kanban-still-icon"
                            : notch < shown
                              ? "bg-kanban-title"
                              : "bg-kanban-border",
                        )}
                      />
                    ))}
                  </span>
                )}
              </div>
            );
          })}
          {rows.map((lane, row) => {
            const closed = lane ? shut(`lane:${lane.id}`) : false;
            const open = columns.filter((column) => !shut(column.id));
            const cells = closed
              ? null
              : open.map((column) => (
                  <Cell
                    key={cellOf(column.id, lane?.id)}
                    column={column}
                    lane={lane}
                    at={columns.indexOf(column) + 1}
                    row={lanes ? row * 2 + 3 : 2}
                    joined={!lanes}
                    label={`${column.title}${lane ? `, ${lane.title}` : ""}`}
                    onAdd={onAdd && ((title) => onAdd(title, column.id, lane?.id))}
                    addLabel={addLabel}
                  >
                    {(() => {
                      const list = cellCards(column.id, lane?.id);
                      const others = list.filter((card) => card.id !== held?.card.id);
                      const here = held && held.column === column.id && held.lane === lane?.id;
                      const parts = others.map((card) => (
                        <CardView
                          key={card.id}
                          card={card}
                          still={
                            stillAfter > 0 && card.since && !column.done
                              ? daysBetween(toDay(readDate(card.since), timeZone), today)
                              : 0
                          }
                          stillAfter={stillAfter}
                          selected={openId === card.id}
                          tabStop={tabStop === card.id}
                          movable={Boolean(onMove)}
                          helpId={helpId}
                          onDown={(event) => drag(event, card)}
                          onKey={(event) => press(event, card)}
                          onFocus={() => setActive(card.id)}
                          onOpen={onOpen && (() => !justDragged() && onOpen(card))}
                          menu={
                            (onMove || renderMenu) && (
                              <>
                                {renderMenu?.(card)}
                                {renderMenu && onMove && <MenuSeparator />}
                                {onMove && (
                                  <MenuGroup>
                                    <MenuGroupLabel>{words.moveTo}</MenuGroupLabel>
                                    {columns
                                      .filter((each) => each.id !== card.column)
                                      .map((each) => {
                                        const full = fullFor(card, each.id);
                                        return (
                                          <MenuItem
                                            key={each.id}
                                            disabled={Boolean(full) && whenFull === "block"}
                                            onClick={() =>
                                              move(card, {
                                                column: each.id,
                                                lane: lane?.id,
                                                index: 0,
                                              })
                                            }
                                          >
                                            {each.title}
                                            {full && (
                                              <span className="text-kanban-over">
                                                , {words.full}
                                              </span>
                                            )}
                                          </MenuItem>
                                        );
                                      })}
                                    {lanes
                                      ?.filter((each) => each.id !== lane?.id)
                                      .map((each) => (
                                        <MenuItem
                                          key={`lane ${each.id}`}
                                          onClick={() =>
                                            move(card, {
                                              column: card.column,
                                              lane: each.id,
                                              index: 0,
                                            })
                                          }
                                        >
                                          {each.title}
                                        </MenuItem>
                                      ))}
                                    {list[0]?.id !== card.id && (
                                      <MenuItem
                                        onClick={() =>
                                          move(card, {
                                            column: card.column,
                                            lane: lane?.id,
                                            index: 0,
                                          })
                                        }
                                      >
                                        {words.top}
                                      </MenuItem>
                                    )}
                                    {list[list.length - 1]?.id !== card.id && (
                                      <MenuItem
                                        onClick={() =>
                                          move(card, {
                                            column: card.column,
                                            lane: lane?.id,
                                            index: list.length - 1,
                                          })
                                        }
                                      >
                                        {words.bottom}
                                      </MenuItem>
                                    )}
                                  </MenuGroup>
                                )}
                              </>
                            )
                          }
                        >
                          {renderCard?.(card)}
                        </CardView>
                      ));
                      if (here)
                        parts.splice(
                          held.index,
                          0,
                          <Slot
                            key="slot"
                            height={held.height}
                            title={held.keys ? held.card.title : undefined}
                            full={fullFor(held.card, column.id)}
                            blocked={whenFull === "block"}
                            onKey={(event) => press(event, held.card)}
                            onLeave={() => hold.current?.keys && take(null)}
                          />,
                        );
                      return parts;
                    })()}
                  </Cell>
                ));
            if (!lane) return cells;
            const inLane = cards.filter((card) => laneOf(card) === lane.id).length;
            return [
              <div
                key={`head ${lane.id}`}
                style={{ gridRow: row * 2 + 2 }}
                className="col-span-full mt-2 flex items-center border-kanban-lane-line border-t pt-1"
              >
                <button
                  type="button"
                  aria-expanded={!closed}
                  onClick={() => fold(`lane:${lane.id}`)}
                  className="sticky left-0 flex cursor-pointer items-center gap-1.5 rounded-control bg-transparent px-1 py-1 type-heading-compact-01 text-kanban-lane outline-none focus-visible:outline-2 focus-visible:outline-focus"
                >
                  <Icon
                    icon={CaretDown}
                    size="sm"
                    className={cn(
                      "transition-[rotate] duration-fast-02 reduced-motion:transition-none",
                      closed && "-rotate-90",
                    )}
                  />
                  {lane.title}
                  <span className="type-label-01 font-normal text-kanban-count tabular-nums">
                    {inLane}
                  </span>
                </button>
              </div>,
              cells,
            ];
          })}
        </div>
      </div>
      <p id={helpId} hidden>
        {onMove ? words.help : ""}
      </p>
    </section>
  );
}

/** The cards of one column in one lane, with the quick way to add one more. */
function Cell({
  column,
  lane,
  at,
  row,
  joined,
  label,
  onAdd,
  addLabel,
  children,
}: {
  column: KanbanColumn;
  lane: KanbanLane | undefined;
  at: number;
  row: number;
  joined: boolean;
  label: string;
  onAdd?: (title: string) => void;
  addLabel: string;
  children: ReactNode;
}): ReactElement {
  const words = useWords("kanbanBoard", kanbanBoardWords);
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const opener = useRef<HTMLButtonElement>(null);
  const add = () => {
    const title = text.trim();
    if (!title) return;
    onAdd?.(title);
    announce(words.added(title, column.title));
    setText("");
  };
  const close = () => {
    setAdding(false);
    setText("");
    requestAnimationFrame(() => opener.current?.focus());
  };
  return (
    <div
      data-cell={cellOf(column.id, lane?.id)}
      data-column={column.id}
      data-lane={lane?.id}
      className={cn(
        "bg-kanban-column px-2 pb-2",
        joined ? "rounded-b-kanban" : "mt-1 rounded-kanban pt-2",
      )}
      style={{ gridColumn: at, gridRow: row }}
    >
      <ul aria-label={label} className="m-0 flex min-h-2 list-none flex-col gap-2 p-0">
        {children}
      </ul>
      {onAdd &&
        (adding ? (
          <form
            className="mt-2 flex flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              add();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") close();
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget) && !text.trim())
                setAdding(false);
            }}
          >
            <TextInput
              autoFocus
              aria-label={words.titleFor(label)}
              placeholder={words.title}
              value={text}
              onValueChange={setText}
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={!text.trim()}>
                {words.add}
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={close}>
                {words.done}
              </Button>
            </div>
          </form>
        ) : (
          <Button
            ref={opener}
            variant="ghost"
            size="sm"
            startIcon={<Icon icon={Plus} />}
            className="mt-1 w-full justify-start"
            aria-label={`${addLabel}, ${label}`}
            onClick={() => setAdding(true)}
          >
            {addLabel}
          </Button>
        ))}
    </div>
  );
}

/** Where the card would land. With the keyboard, it is the card itself. */
function Slot({
  height,
  title,
  full,
  blocked,
  onKey,
  onLeave,
}: {
  height: number;
  title?: string;
  full: string | null;
  blocked: boolean;
  onKey: (event: KeyboardEvent) => void;
  onLeave: () => void;
}): ReactElement {
  const el = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (title === undefined) return;
    el.current?.focus({ preventScroll: true });
    el.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [title]);
  const look =
    "flex w-full flex-col items-start justify-center gap-1 rounded-event border border-kanban-slot-border border-dashed bg-kanban-slot px-3";
  const problem = full && <PlaceProblem words={[full]} blocked={blocked} className="self-center" />;
  return (
    <li data-flip="slot" aria-hidden={title === undefined || undefined}>
      {title === undefined ? (
        <div className={look} style={{ height }}>
          {problem}
        </div>
      ) : (
        <button
          ref={el}
          type="button"
          onKeyDown={onKey}
          onKeyUp={(event) => event.key === " " && event.preventDefault()}
          onBlur={onLeave}
          className={cn(look, "text-start outline-2 outline-offset-2 outline-focus")}
          style={{ minHeight: height }}
        >
          <span className="type-body-compact-01 font-medium text-kanban-title">{title}</span>
          {problem}
        </button>
      )}
    </li>
  );
}

function CardView({
  card,
  still,
  stillAfter,
  selected,
  tabStop,
  movable,
  helpId,
  onDown,
  onKey,
  onFocus,
  onOpen,
  menu,
  children,
}: {
  card: KanbanCard;
  still: number;
  stillAfter: number;
  selected: boolean;
  tabStop: boolean;
  movable: boolean;
  helpId: string;
  onDown: (event: PointerEvent<HTMLElement>) => void;
  onKey: (event: KeyboardEvent) => void;
  onFocus: () => void;
  onOpen?: () => void;
  menu: ReactNode;
  children: ReactNode;
}): ReactElement {
  const words = useWords("kanbanBoard", kanbanBoardWords);
  const late = stillAfter > 0 && still >= stillAfter;
  return (
    <li
      data-flip={card.id}
      data-card={card.id}
      onPointerDown={onDown}
      onFocus={onFocus}
      className={cn(
        "group/card relative list-none touch-manipulation select-none rounded-event border bg-kanban-card px-3 py-2.5",
        "transition-[background-color,border-color,box-shadow] duration-fast-02 hover:border-kanban-card-border-hover hover:bg-kanban-card-hover",
        selected
          ? "border-kanban-card-border-selected ring-1 ring-kanban-card-border-selected"
          : "border-kanban-card-border",
        movable && "cursor-grab",
      )}
    >
      <div className="flex items-start gap-1">
        <button
          type="button"
          data-title={card.id}
          tabIndex={tabStop ? 0 : -1}
          aria-describedby={movable ? helpId : undefined}
          onClick={onOpen}
          onKeyDown={onKey}
          onKeyUp={(event) => event.key === " " && event.preventDefault()}
          className={cn(
            "min-w-0 flex-1 bg-transparent p-0 text-start type-body-compact-01 font-medium text-kanban-title outline-none",
            // The whole card opens it.
            "after:absolute after:inset-0 after:rounded-event after:content-['']",
            "focus-visible:after:outline-2 focus-visible:after:outline-offset-1 focus-visible:after:outline-focus",
            onOpen && !movable ? "cursor-pointer" : "cursor-[inherit]",
          )}
        >
          {card.title}
        </button>
        {menu && (
          <Menu>
            <MenuTrigger
              render={
                <Button
                  data-still
                  variant="ghost"
                  size="sm"
                  iconOnly
                  tabIndex={tabStop ? 0 : -1}
                  aria-label={words.actionsFor(card.title)}
                  className="relative z-[1] -me-1.5 -mt-1 opacity-0 focus-visible:opacity-100 group-hover/card:opacity-100 data-[popup-open]:opacity-100 pointer-coarse:opacity-100"
                >
                  <Icon icon={DotsThree} weight="bold" />
                </Button>
              }
            />
            <MenuContent align="end">{menu}</MenuContent>
          </Menu>
        )}
      </div>
      {(card.note || children || card.blocked || late || card.people) && (
        <div className="mt-1 flex items-end gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1 type-helper-01 text-kanban-text">
            {card.note}
            {children && <div>{children}</div>}
            {card.blocked && (
              <span className="flex items-center gap-1 font-medium text-kanban-blocked">
                <Icon
                  icon={Prohibit}
                  size="sm"
                  weight="bold"
                  className="shrink-0 text-kanban-blocked-icon"
                />
                <span className="sr-only">{words.blocked}</span>
                {card.blocked}
              </span>
            )}
            {late && (
              <span className="flex items-center gap-1 text-kanban-still">
                <Icon icon={ClockCountdown} size="sm" className="shrink-0 text-kanban-still-icon" />
                {words.notMoved(still)}
              </span>
            )}
          </div>
          {card.people && card.people.length > 0 && (
            <div data-still className="relative z-[1]">
              <AvatarGroup
                people={card.people}
                label={words.peopleOn(card.title)}
                size="sm"
                max={3}
              />
            </div>
          )}
        </div>
      )}
    </li>
  );
}
