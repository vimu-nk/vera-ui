import { ArrowUp, CaretDown, CornersOut, Minus, Plus, UserPlus } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { Combobox } from "../combobox/combobox";
import { EmptyState } from "../empty-state/empty-state";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { LEAVE, useLeaving } from "../lib/leaving";
import { prefersReducedMotion } from "../lib/motion";
import { smooth } from "../lib/overlay";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { Popover, PopoverContent } from "../popover/popover";
import {
  CARD,
  layOut,
  makeOrg,
  managersOf,
  type OrgNode,
  type OrgPerson,
  type Placed,
} from "./layout";
import { orgChartWords } from "./words";

const EDGE = 24;
const ZOOMS = [0.4, 0.55, 0.7, 0.85, 1, 1.2];

export interface OrgChartProps<Person extends OrgPerson = OrgPerson> {
  /** Names the chart, in Title Case: "Finance Department". */
  label: string;
  /** Everyone, each with the `id` of their manager. A position without a name is vacant. */
  people: readonly Person[];
  /** How many levels are open at first. @default 2 */
  openLevels?: number;
  /** The person who is chosen: their line to the top stands out. */
  selected?: string | null;
  /** Called with the `id` of the person people chose. */
  onSelectedChange?: (id: string | null) => void;
  /** More in the details of a person, such as a link to their page. */
  renderDetails?: (person: Person) => ReactNode;
  /** What to call the ones below someone: "people", "positions". @default "people" */
  unit?: string;
  /** Hides the search and the zoom. */
  hideToolbar?: boolean;
  /** Beside the search. */
  toolbar?: ReactNode;
  /** Scrolls inside this height. @default 640 */
  maxHeight?: number | string;
  className?: string;
}

/**
 * Who reports to whom. It opens at the top levels, and the number under a manager says how many
 * people are below them: press it to open or fold the team. Vacant positions are dashed, second
 * managers have a dotted line, and the search takes you to a person and shows their line to the
 * top. On a phone it becomes a list with the same teams.
 */
export function OrgChart<Person extends OrgPerson = OrgPerson>({
  label,
  people,
  openLevels = 2,
  selected: givenSelected,
  onSelectedChange,
  renderDetails,
  unit: givenUnit,
  hideToolbar,
  toolbar,
  maxHeight = 640,
  className,
}: OrgChartProps<Person>): ReactElement {
  const words = useWords("orgChart", orgChartWords);
  const unit = givenUnit ?? words.unit;
  const [frame, width] = useWidth<HTMLDivElement>();
  const phone = width > 0 && width < 560;
  const { nodes, roots: top } = useMemo(() => makeOrg(people), [people]);
  const [open, setOpen] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        [...nodes.values()].filter((node) => node.level < openLevels).map((node) => node.person.id),
      ),
  );
  // One team can fill the chart on its own.
  const [only, setOnly] = useState<string | null>(null);
  const roots = useMemo(() => (only && nodes.has(only) ? [only] : top), [only, nodes, top]);
  const layout = useMemo(() => layOut(nodes, roots, open), [nodes, roots, open]);
  const [innerSelected, setInnerSelected] = useState<string | null>(null);
  const selected = givenSelected === undefined ? innerSelected : givenSelected;
  const [card, setCard] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const box = useRef<HTMLDivElement>(null);
  const tree = useRef<HTMLDivElement>(null);
  /** The spot that stays still on the screen while the rest makes room. */
  const anchor = useRef<{ id: string; left: number; top: number } | null>(null);
  const goal = useRef<string | null>(null);
  /** The team that was just opened, which should be in sight as a whole. */
  const fresh = useRef<string | null>(null);

  const select = (id: string | null) => {
    if (givenSelected === undefined) setInnerSelected(id);
    onSelectedChange?.(id);
  };
  const line = useMemo(
    () =>
      new Set(selected && nodes.has(selected) ? [...managersOf(nodes, selected), selected] : []),
    [nodes, selected],
  );
  const wide = layout.width + EDGE * 2;
  const tall = layout.height + EDGE * 2;
  const room = Math.max(0, width - 2);
  const shift = Math.max(0, (room / zoom - wide) / 2);

  const spot = useCallback(
    (id: string) => {
      const at = layout.at.get(id);
      return at && { left: (at.x + EDGE + shift) * zoom, top: (at.y + EDGE) * zoom };
    },
    [layout, shift, zoom],
  );
  // Opening a team moves the whole chart, so the one that was pressed stays where it was.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    if (goal.current) {
      const at = spot(goal.current);
      goal.current = null;
      if (at)
        el.scrollTo({
          left: at.left - (el.clientWidth - CARD.width * zoom) / 2,
          top: at.top - (el.clientHeight - CARD.height * zoom) / 2,
          behavior: prefersReducedMotion(el) ? "instant" : "smooth",
        });
      return;
    }
    const was = anchor.current;
    anchor.current = null;
    const now = was && spot(was.id);
    if (!was || !now) return;
    el.scrollLeft = now.left - was.left;
    el.scrollTop = now.top - was.top;
    const team = (fresh.current && nodes.get(fresh.current)?.reports) || [];
    fresh.current = null;
    const spots = team.flatMap((id) => spot(id) ?? []);
    if (spots.length === 0) return;
    const left = Math.min(...spots.map((each) => each.left)) - 16;
    const right = Math.max(...spots.map((each) => each.left)) + CARD.width * zoom + 16;
    const top = Math.max(...spots.map((each) => each.top)) + CARD.height * zoom + 24;
    const to = {
      left:
        left < el.scrollLeft
          ? left
          : Math.min(left, Math.max(el.scrollLeft, right - el.clientWidth)),
      top: Math.min(now.top - 16, Math.max(el.scrollTop, top - el.clientHeight)),
    };
    if (to.left !== el.scrollLeft || to.top > el.scrollTop)
      el.scrollTo({
        left: to.left,
        top: Math.max(to.top, 0),
        behavior: prefersReducedMotion(el) ? "instant" : "smooth",
      });
  }, [spot, nodes, zoom]);
  const keep = (id: string) => {
    const at = spot(id);
    const el = box.current;
    if (at && el)
      anchor.current = { id, left: at.left - el.scrollLeft, top: at.top - el.scrollTop };
  };
  // Starts with the top of the chart in the middle.
  const started = useRef(false);
  useEffect(() => {
    const el = box.current;
    if (started.current || !el || room === 0 || !roots[0]) return;
    started.current = true;
    const at = spot(roots[0]);
    if (at) el.scrollLeft = at.left - (el.clientWidth - CARD.width) / 2;
  }, [room, roots, spot]);

  const fold = (id: string, unfold: boolean) => {
    keep(id);
    fresh.current = unfold ? id : null;
    const node = nodes.get(id);
    setOpen((was) => {
      const next = new Set(was);
      if (unfold) next.add(id);
      else next.delete(id);
      return next;
    });
    announce(
      unfold
        ? words.opened(node?.reports.length ?? 0, node?.person.name ?? node?.person.role ?? "")
        : words.folded,
    );
  };
  const focusOn = (id: string | undefined | null) => {
    if (!id) return;
    setActive(id);
    requestAnimationFrame(() => {
      const el = tree.current?.querySelector<HTMLElement>(`[data-person="${CSS.escape(id)}"]`);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  };
  const find = (id: string) => {
    if (only && !managersOf(nodes, id).includes(only) && id !== only) setOnly(null);
    setOpen((was) => new Set([...was, ...managersOf(nodes, id)]));
    goal.current = id;
    select(id);
    setActive(id);
    const node = nodes.get(id);
    announce(`${node?.person.name ?? words.vacant}, ${node?.person.role}.`);
  };
  const zoomTo = (next: number) => {
    const el = box.current;
    const near = layout.placed.find((each) => {
      const at = spot(each.id);
      return (
        el &&
        at &&
        at.left + CARD.width * zoom > el.scrollLeft + el.clientWidth / 2 &&
        at.top + CARD.height * zoom > el.scrollTop
      );
    });
    if (near) keep(near.id);
    setZoom(next);
  };
  const step = (by: 1 | -1) => {
    const next =
      by > 0
        ? ZOOMS.find((each) => each > zoom + 0.01)
        : ZOOMS.findLast((each) => each < zoom - 0.01);
    if (next) zoomTo(next);
  };
  const fit = Math.max(0.3, Math.min(1, room / wide));

  const press = (event: KeyboardEvent, id: string) => {
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey)
      return;
    const { key } = event;
    const order = layout.placed;
    const i = order.findIndex((each) => each.id === id);
    const node = nodes.get(id) as OrgNode;
    if (key === "ArrowDown") focusOn(order[i + 1]?.id);
    else if (key === "ArrowUp") focusOn(order[i - 1]?.id);
    else if (key === "Home") focusOn(order[0]?.id);
    else if (key === "End") focusOn(order[order.length - 1]?.id);
    else if (key === "ArrowRight") {
      if (node.reports.length > 0 && !open.has(id)) fold(id, true);
      else if (node.reports.length > 0) focusOn(node.reports[0]);
    } else if (key === "ArrowLeft") {
      if (node.reports.length > 0 && open.has(id)) fold(id, false);
      else if (id !== only) focusOn(node.parent);
    } else if (key === "Enter" || key === " ") {
      select(id);
      setCard(id);
    } else return;
    event.preventDefault();
  };

  // People drag the empty space to look around, as on a map.
  const pan = (event: PointerEvent) => {
    const el = box.current;
    if (
      event.pointerType !== "mouse" ||
      event.button !== 0 ||
      !el ||
      (event.target as HTMLElement).closest("[data-person]")
    )
      return;
    const from = { x: event.clientX + el.scrollLeft, y: event.clientY + el.scrollTop };
    const move = (at: globalThis.PointerEvent) => {
      el.scrollLeft = from.x - at.clientX;
      el.scrollTop = from.y - at.clientY;
    };
    const stop = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", stop);
      removeEventListener("pointercancel", stop);
      el.style.cursor = "";
    };
    el.style.cursor = "grabbing";
    addEventListener("pointermove", move);
    addEventListener("pointerup", stop);
    addEventListener("pointercancel", stop);
  };

  const items = useMemo(
    () =>
      [...nodes.values()].map(({ person }) => ({
        value: person.id,
        label: person.name ?? words.vacantRole(person.role),
        description: person.name && person.role,
      })),
    [nodes, words],
  );
  const order = layout.placed;
  const drawn = useLeaving(order);
  const tabStop = active && layout.at.has(active) ? active : order[0]?.id;
  const near = over ?? card ?? selected;
  const dotted = useMemo(
    () =>
      order.flatMap(({ id }) =>
        (nodes.get(id)?.person.alsoReportsTo ?? []).flatMap((boss) => {
          const a = layout.at.get(boss);
          const b = layout.at.get(id);
          return a && b ? [{ boss, id, path: dottedPath(a, b) }] : [];
        }),
      ),
    [order, nodes, layout.at],
  );
  const chosen = card ? nodes.get(card) : undefined;
  const nameOf = (id: string) => nodes.get(id)?.person.name ?? nodes.get(id)?.person.role ?? "";

  const cardProps = (id: string, node: OrgNode) => ({
    id,
    node,
    unit,
    open: node.reports.length > 0 ? open.has(id) : undefined,
    chosen: selected === id,
    onLine: line.has(id),
    tabStop: tabStop === id,
    onFold: () => fold(id, !open.has(id)),
    onOpen: () => {
      select(id);
      setCard(id);
    },
    onKeyDown: (event: KeyboardEvent) => press(event, id),
    onFocus: () => setActive(id),
    onOver: (on: boolean) => setOver(on ? id : null),
  });

  return (
    <section aria-label={label} ref={frame} className={cn("min-w-0", className)}>
      {!hideToolbar && (
        <div className="flex flex-wrap items-center gap-2 pb-3">
          <div className={phone ? "w-full" : "w-72"}>
            <Combobox
              aria-label={words.find}
              placeholder={words.findPlaceholder}
              items={items}
              value={selected}
              onValueChange={(id) => (id ? find(id as string) : select(null))}
              emptyText={words.nobodyFound}
            />
          </div>
          {only && (
            <Button
              variant="secondary"
              startIcon={<Icon icon={ArrowUp} />}
              onClick={() => {
                goal.current = only;
                setOnly(null);
              }}
            >
              {words.showEveryone}
            </Button>
          )}
          {toolbar}
          {!phone && (
            <div className="ms-auto flex items-center gap-1">
              <Button
                variant="ghost"
                iconOnly
                aria-label={words.zoomOut}
                disabled={zoom <= (ZOOMS[0] as number)}
                onClick={() => step(-1)}
                {...hint(words.zoomOut)}
              >
                <Icon icon={Minus} />
              </Button>
              <span className="w-11 text-center type-label-01 text-org-text tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                iconOnly
                aria-label={words.zoomIn}
                disabled={zoom >= (ZOOMS[ZOOMS.length - 1] as number)}
                onClick={() => step(1)}
                {...hint(words.zoomIn)}
              >
                <Icon icon={Plus} />
              </Button>
              <Button
                variant="ghost"
                iconOnly
                aria-label={words.fitToWidth}
                onClick={() => zoomTo(fit)}
                {...hint(words.fitToWidth)}
              >
                <Icon icon={CornersOut} />
              </Button>
            </div>
          )}
        </div>
      )}
      {order.length === 0 ? (
        <EmptyState size="sm" title={words.empty} headingLevel={4}>
          {words.emptyText}
        </EmptyState>
      ) : phone ? (
        <div
          ref={tree}
          role="tree"
          aria-label={label}
          className="overflow-hidden rounded-org border border-org-border bg-org-background"
        >
          {order.map(({ id }) => {
            const node = nodes.get(id) as OrgNode;
            return (
              <OrgRow
                key={id}
                {...cardProps(id, node)}
                indent={node.level - (nodes.get(roots[0] ?? "")?.level ?? 1)}
              />
            );
          })}
        </div>
      ) : (
        <div
          ref={box}
          onPointerDown={pan}
          className="cursor-grab overflow-auto overscroll-contain rounded-org border border-org-border"
          style={{ maxHeight }}
        >
          <div style={{ width: Math.max(room, wide * zoom), height: tall * zoom }}>
            <div
              ref={tree}
              role="tree"
              aria-label={label}
              className="relative origin-top-left"
              style={{ width: wide, height: tall, scale: zoom, translate: `${shift * zoom}px 0px` }}
            >
              <svg
                key={layout.lines.map((each) => each.id).join()}
                aria-hidden="true"
                width={wide}
                height={tall}
                className="pointer-events-none absolute inset-0 animate-enter reduced-motion:animate-none"
              >
                <g transform={`translate(${EDGE},${EDGE})`} fill="none">
                  {layout.lines.map((each) => (
                    <path
                      key={each.id}
                      d={each.path}
                      strokeWidth={1.25}
                      className="stroke-org-line"
                    />
                  ))}
                  {[...line].map((id) => {
                    const node = nodes.get(id);
                    const a = node?.parent && layout.at.get(node.parent);
                    const b = layout.at.get(id);
                    return a && b ? (
                      <path
                        key={id}
                        d={linePath(a, b)}
                        strokeWidth={2}
                        className="stroke-org-line-strong"
                      />
                    ) : null;
                  })}
                  {dotted.map((each) => {
                    const strong = near === each.boss || near === each.id;
                    return (
                      <path
                        key={`${each.boss} ${each.id}`}
                        d={each.path}
                        strokeWidth={strong ? 2 : 1.5}
                        strokeDasharray="1 5"
                        strokeLinecap="round"
                        className={cn(
                          "transition-[stroke] duration-fast-02",
                          strong ? "stroke-org-line-strong" : "stroke-org-text",
                        )}
                      />
                    );
                  })}
                </g>
              </svg>
              {drawn.map(({ item: { id, x, y }, leaving }) => {
                const node = nodes.get(id);
                if (!node) return null;
                // Teams grow out of their manager, and fold back into them.
                let from: Placed | undefined;
                for (let at = node.parent; at && !from; at = nodes.get(at)?.parent ?? null)
                  from = layout.at.get(at);
                return (
                  <OrgCard
                    key={id}
                    {...cardProps(id, node)}
                    x={(leaving ? (from?.x ?? x) : x) + EDGE}
                    y={(leaving ? (from?.y ?? y) : y) + EDGE}
                    from={from && { x: from.x + EDGE, y: from.y + EDGE }}
                    leaving={leaving}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}
      <Popover open={card !== null} onOpenChange={(on) => !on && setCard(null)}>
        {chosen && (
          <PopoverContent
            anchor={() =>
              tree.current?.querySelector<HTMLElement>(
                `[data-person="${CSS.escape(card ?? "")}"]`,
              ) ?? null
            }
            side="bottom"
            align="start"
            title={chosen.person.name ?? words.vacantPosition}
            description={chosen.person.role}
            finalFocus={() =>
              tree.current?.querySelector<HTMLElement>(
                `[data-person="${CSS.escape(card ?? "")}"]`,
              ) ?? true
            }
            footer={
              chosen.reports.length > 0 && only !== card ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setOpen((was) => new Set([...was, chosen.person.id]));
                    goal.current = chosen.person.id;
                    setOnly(chosen.person.id);
                    setCard(null);
                  }}
                >
                  {words.showTeam}
                </Button>
              ) : undefined
            }
          >
            <div className="flex flex-col gap-1.5 type-body-compact-01 text-popover-text">
              {chosen.parent && <span>{words.reportsTo(nameOf(chosen.parent))}</span>}
              {(chosen.person.alsoReportsTo ?? []).some((id) => nodes.has(id)) && (
                <span>
                  {words.alsoReportsTo(
                    (chosen.person.alsoReportsTo ?? []).filter((id) => nodes.has(id)).map(nameOf),
                  )}
                </span>
              )}
              {chosen.reports.length > 0 && (
                <span>{words.team(chosen.reports.length, chosen.team, unit, chosen.vacant)}</span>
              )}
              {chosen.person.note && <span>{chosen.person.note}</span>}
              {renderDetails?.(chosen.person as Person)}
            </div>
          </PopoverContent>
        )}
      </Popover>
    </section>
  );
}

/** From a manager to one person, along the same corners as the line of the team. */
function linePath(a: Placed, b: Placed): string {
  const { width: W, height: H } = CARD;
  // In a stack the line runs down the side.
  if (b.x > a.x && b.x < a.x + W / 2 && b.y - a.y - H < 40)
    return `M${a.x + 12},${a.y + H}V${b.y + H / 2 - 6}q0,6 6,6H${b.x}`;
  const middle = a.x + W / 2;
  const to = b.x + W / 2;
  const bus = a.y + H + (b.y - a.y - H) / 2;
  if (b.y - a.y > H + 48.5 || Math.abs(b.y - a.y - H - 36) < 1) {
    const spine = b.x - 14;
    const down = a.y + H + 24;
    return spine - a.x < 20
      ? `M${a.x + 12},${a.y + H}V${b.y + H / 2 - 6}q0,6 6,6H${b.x}`
      : `M${a.x + 12},${a.y + H}V${down}H${spine - 6}q6,0 6,6V${b.y + H / 2 - 6}q0,6 6,6H${b.x}`;
  }
  const way = Math.sign(to - middle);
  return Math.abs(to - middle) < 8
    ? `M${middle},${a.y + H}V${bus}L${to},${bus + 8}V${b.y}`
    : `M${middle},${a.y + H}V${bus}H${to - way * 6}q${way * 6},0 ${way * 6},6V${b.y}`;
}

/** A soft bend from the side of a second manager to the side of a person. */
function dottedPath(a: Placed, b: Placed): string {
  const { width: W, height: H } = CARD;
  const right = b.x > a.x;
  const x1 = right ? a.x + W : a.x;
  const y1 = a.y + H / 2;
  if (Math.abs(b.y - a.y) < H) {
    const x2 = right ? b.x : b.x + W;
    return `M${x1},${y1}L${x2},${b.y + H / 2}`;
  }
  const x2 = b.x + W / 2 + (right ? -40 : 40);
  const bend = Math.max(30, Math.abs(b.y - y1) / 2);
  return `M${x1},${y1}C${x1 + (right ? bend : -bend)},${y1} ${x2},${b.y - bend} ${x2},${b.y}`;
}

interface CardProps {
  id: string;
  node: OrgNode;
  unit: string;
  open?: boolean;
  chosen: boolean;
  /** Between the chosen person and the top. */
  onLine: boolean;
  tabStop: boolean;
  onFold: () => void;
  onOpen: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onFocus: () => void;
  onOver: (on: boolean) => void;
}

const describe = (
  { person, team, vacant, reports }: OrgNode,
  unit: string,
  words: typeof orgChartWords,
) =>
  [
    person.name ?? words.vacant,
    person.role,
    reports.length > 0 ? words.below(team, unit) : "",
    vacant > 0 ? words.vacantBelow(vacant) : "",
  ]
    .filter(Boolean)
    .join(", ");

const treeItem = ({
  id,
  node,
  open,
  chosen,
  tabStop,
  onKeyDown,
  onFocus,
  onOpen,
  onOver,
}: CardProps) => ({
  role: "treeitem" as const,
  "data-person": id,
  "aria-level": node.level,
  "aria-posinset": node.position,
  "aria-setsize": node.of,
  "aria-expanded": open,
  "aria-selected": chosen,
  tabIndex: tabStop ? 0 : -1,
  onKeyDown,
  onClick: onOpen,
  onFocus: (event: { target: unknown; currentTarget: unknown }) => {
    if (event.target === event.currentTarget) onFocus();
  },
  onPointerEnter: () => onOver(true),
  onPointerLeave: () => onOver(false),
});

function Face({ person, size }: { person: OrgPerson; size: "md" | "lg" }): ReactElement {
  return person.name ? (
    <Avatar name={person.name} image={person.image} size={size} decorative />
  ) : (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border border-org-vacant-border border-dashed text-org-text",
        size === "lg" ? "size-8" : "size-6",
      )}
    >
      <Icon icon={UserPlus} size="sm" />
    </span>
  );
}

function OrgCard({
  x,
  y,
  from,
  leaving,
  ...props
}: CardProps & {
  x: number;
  y: number;
  from?: { x: number; y: number };
  leaving: boolean;
}): ReactElement {
  const words = useWords("orgChart", orgChartWords);
  const { node, unit, open, chosen, onLine, onFold } = props;
  const { person, reports, team, vacant } = node;
  const el = useRef<HTMLDivElement>(null);
  const was = useRef(from);
  useLayoutEffect(() => {
    const before = was.current;
    was.current = { x, y };
    if (!before || (before.x === x && before.y === y) || prefersReducedMotion(el.current)) return;
    const born = before === from;
    el.current?.animate?.(
      [
        { translate: `${before.x}px ${before.y}px`, ...(born && { opacity: 0 }) },
        { translate: `${x}px ${y}px`, ...(born && { opacity: 1 }) },
      ],
      leaving
        ? { duration: LEAVE, easing: "ease-in" }
        : { duration: smooth.ms, easing: smooth.easing },
    );
  }, [x, y, from, leaving]);
  return (
    <div
      ref={el}
      {...treeItem(props)}
      aria-hidden={leaving || undefined}
      className={cn(
        "group/org absolute top-0 left-0 flex cursor-pointer items-center gap-2.5 rounded-org border px-3 pb-1 outline-none select-none",
        "transition-[border-color,background-color,opacity] duration-fast-02 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        person.name
          ? "border-org-border bg-org-background hover:border-org-border-hover"
          : "border-org-vacant-border border-dashed bg-org-vacant-background",
        onLine && "border-org-border-selected",
        chosen && "ring-1 ring-org-border-selected",
        leaving && "pointer-events-none -z-10 opacity-0",
      )}
      style={{ translate: `${x}px ${y}px`, width: CARD.width, height: CARD.height }}
    >
      <span className="sr-only">{describe(node, unit, words)}</span>
      <Face person={person} size="lg" />
      <span
        aria-hidden
        className="min-w-0 flex-1"
        {...hint(`${person.name ?? words.vacant}\n${person.role}`, { whenCut: true })}
      >
        <span
          className={cn(
            "block truncate type-body-compact-01",
            person.name ? "font-medium text-org-title" : "text-org-text",
          )}
        >
          {person.name ?? words.vacant}
        </span>
        <span className="block truncate type-helper-01 text-org-text">{person.role}</span>
      </span>
      {reports.length > 0 && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={(event) => {
            event.stopPropagation();
            onFold();
          }}
          className="absolute -bottom-3.5 left-1/2 z-10 flex h-6 -translate-x-1/2 cursor-pointer items-center gap-1 rounded-full border border-org-border bg-org-count px-2 type-label-01 font-medium text-org-count-text tabular-nums hover:border-org-border-hover"
          {...hint(`${open ? words.foldTeam : words.openTeam}\n${words.size(team, unit, vacant)}`)}
        >
          {team}
          <Icon
            icon={CaretDown}
            size="sm"
            className={cn(
              "transition-[rotate] duration-fast-02 reduced-motion:transition-none",
              open && "rotate-180",
            )}
          />
        </button>
      )}
    </div>
  );
}

/** The same person in the list on a phone. */
function OrgRow({ indent, ...props }: CardProps & { indent: number }): ReactElement {
  const words = useWords("orgChart", orgChartWords);
  const { node, unit, open, chosen, onFold } = props;
  const { person, reports, team } = node;
  return (
    <div
      {...treeItem(props)}
      className={cn(
        "flex min-h-12 animate-enter cursor-pointer items-center gap-2.5 border-org-border border-b py-1.5 pe-2 outline-none last:border-b-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus reduced-motion:animate-none",
        chosen ? "bg-layer-01-selected" : "hover:bg-org-background-hover",
      )}
      style={{ paddingInlineStart: 12 + Math.min(indent, 6) * 18 }}
    >
      <span className="sr-only">{describe(node, unit, words)}</span>
      <Face person={person} size="md" />
      <span aria-hidden className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate type-body-compact-01",
            person.name ? "font-medium text-org-title" : "text-org-text",
          )}
        >
          {person.name ?? words.vacant}
        </span>
        <span className="block truncate type-helper-01 text-org-text">{person.role}</span>
      </span>
      {reports.length > 0 && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={(event) => {
            event.stopPropagation();
            onFold();
          }}
          className="flex h-10 min-w-12 cursor-pointer items-center justify-end gap-1 px-1.5 type-label-01 font-medium text-org-count-text tabular-nums"
        >
          {team}
          <Icon
            icon={CaretDown}
            size="sm"
            className={cn(
              "transition-[rotate] duration-fast-02 reduced-motion:transition-none",
              open && "rotate-180",
            )}
          />
        </button>
      )}
    </div>
  );
}
