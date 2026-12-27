import type { ReactNode } from "react";
import type { AvatarImage } from "../avatar/avatar";

/** One position, with the person in it when there is one. */
export interface OrgPerson {
  id: string;
  /** Leave it out for a position that is vacant. */
  name?: string;
  /** In Title Case: "Payroll Manager". */
  role: string;
  image?: AvatarImage;
  /** Who they report to. The ones without a manager are at the top. */
  manager?: string;
  /** Second managers, drawn as dotted lines. */
  alsoReportsTo?: readonly string[];
  /** A few words under the role, in the details: "New York, since 2021". */
  note?: ReactNode;
}

export interface OrgNode {
  person: OrgPerson;
  /** 1 at the top. */
  level: number;
  position: number;
  of: number;
  parent: string | null;
  /** Who reports to them. */
  reports: readonly string[];
  /** Everyone below them, without the vacant positions. */
  team: number;
  /** Vacant positions below them. */
  vacant: number;
}

/** Who reports to whom, from the top down. People in a circle, or without their manager, go to the top. */
export function makeOrg(people: readonly OrgPerson[]): {
  nodes: ReadonlyMap<string, OrgNode>;
  roots: readonly string[];
} {
  const byId = new Map(people.map((person) => [person.id, person]));
  const reports = new Map<string, string[]>();
  const roots: string[] = [];
  for (const person of people) {
    const above = person.manager;
    if (above === undefined || !byId.has(above) || above === person.id) roots.push(person.id);
    else reports.set(above, [...(reports.get(above) ?? []), person.id]);
  }
  const nodes = new Map<string, OrgNode>();
  const visit = (
    id: string,
    parent: string | null,
    level: number,
    position: number,
    of: number,
  ): [number, number] => {
    const mine = (reports.get(id) ?? []).filter((each) => !nodes.has(each));
    const node: OrgNode = {
      person: byId.get(id) as OrgPerson,
      level,
      position,
      of,
      parent,
      reports: mine,
      team: 0,
      vacant: 0,
    };
    nodes.set(id, node);
    let team = 0;
    let vacant = 0;
    mine.forEach((each, i) => {
      const [people, empty] = visit(each, id, level + 1, i + 1, mine.length);
      team += people + (byId.get(each)?.name ? 1 : 0);
      vacant += empty + (byId.get(each)?.name ? 0 : 1);
    });
    Object.assign(node, { team, vacant });
    return [team, vacant];
  };
  roots.forEach((id, i) => {
    visit(id, null, 1, i + 1, roots.length);
  });
  for (const person of people)
    if (!nodes.has(person.id)) {
      roots.push(person.id);
      visit(person.id, null, 1, roots.length, roots.length);
    }
  return { nodes, roots };
}

export const CARD = { width: 212, height: 64 };
const GAP = 20;
/** Room for the line between two levels. */
const RISE = 48;
const INDENT = 26;
const STACK_GAP = 12;
/** More people than this in one stack start another beside it. */
const STACK = 8;

export interface Placed {
  id: string;
  x: number;
  y: number;
}

export interface OrgLayout {
  /** In reading order: a manager first, then their team. */
  placed: readonly Placed[];
  at: ReadonlyMap<string, Placed>;
  /** One path for each team, from its manager. */
  lines: readonly { id: string; path: string }[];
  width: number;
  height: number;
}

/**
 * Teams stand side by side under their manager. A team where nobody has a team of their own
 * stands in a stack, which keeps the chart narrow.
 */
export function layOut(
  nodes: ReadonlyMap<string, OrgNode>,
  roots: readonly string[],
  open: ReadonlySet<string>,
): OrgLayout {
  const at = new Map<string, Placed>();
  const placed: Placed[] = [];
  const lines: { id: string; path: string }[] = [];
  const { width: W, height: H } = CARD;
  const get = (id: string) => nodes.get(id) as OrgNode;
  const isStack = (node: OrgNode) => node.reports.every((each) => get(each).reports.length === 0);
  const columnsOf = (node: OrgNode) => Math.ceil(node.reports.length / STACK);
  const widths = new Map<string, number>();
  const measure = (id: string): number => {
    const node = get(id);
    let width = W;
    if (open.has(id) && node.reports.length > 0) {
      if (isStack(node)) width = columnsOf(node) * (W + INDENT);
      else
        width = Math.max(
          W,
          node.reports.reduce((sum, each) => sum + measure(each), 0) +
            (node.reports.length - 1) * GAP,
        );
    }
    widths.set(id, width);
    return width;
  };
  let bottom = 0;
  /** Returns the middle of the card, for the line from above. */
  const place = (id: string, x: number, y: number): number => {
    const node = get(id);
    const mine: Placed = { id, x, y };
    at.set(id, mine);
    placed.push(mine);
    bottom = Math.max(bottom, y + H);
    if (!open.has(id) || node.reports.length === 0) return x + W / 2;
    if (isStack(node)) {
      const parts: string[] = [];
      const columns = columnsOf(node);
      const each = Math.ceil(node.reports.length / columns);
      const top = y + H + RISE / 2;
      for (let column = 0; column < columns; column += 1) {
        const spine = x + column * (W + INDENT) + 12;
        const team = node.reports.slice(column * each, (column + 1) * each);
        parts.push(
          column === 0
            ? `M${spine},${y + H}V${y + H + RISE - 12 + (team.length - 1) * (H + STACK_GAP) + H / 2 - 6}`
            : `M${x + 12},${top}H${spine - 6}q6,0 6,6V${y + H + RISE - 12 + (team.length - 1) * (H + STACK_GAP) + H / 2 - 6}`,
        );
        team.forEach((report, i) => {
          const cardY = y + H + RISE - 12 + i * (H + STACK_GAP);
          const cardX = spine - 12 + INDENT;
          parts.push(`M${spine},${cardY + H / 2 - 6}q0,6 6,6H${cardX}`);
          const one = { id: report, x: cardX, y: cardY };
          at.set(report, one);
          placed.push(one);
          bottom = Math.max(bottom, cardY + H);
        });
      }
      lines.push({ id, path: parts.join("") });
      return x + W / 2;
    }
    let left = x;
    const total =
      node.reports.reduce((sum, each) => sum + (widths.get(each) as number), 0) +
      (node.reports.length - 1) * GAP;
    left += Math.max(0, ((widths.get(id) as number) - total) / 2);
    const middles: number[] = [];
    for (const each of node.reports) {
      middles.push(place(each, left, y + H + RISE));
      left += (widths.get(each) as number) + GAP;
    }
    const first = middles[0] as number;
    const last = middles[middles.length - 1] as number;
    mine.x = Math.round((first + last) / 2 - W / 2);
    const middle = mine.x + W / 2;
    const bus = y + H + RISE / 2;
    const parts = [`M${middle},${y + H}V${bus}`];
    for (const to of middles) {
      const way = Math.sign(to - middle);
      parts.push(
        Math.abs(to - middle) < 8
          ? `M${middle},${bus}L${to},${bus + 8}V${y + H + RISE}`
          : `M${middle},${bus}H${to - way * 6}q${way * 6},0 ${way * 6},6V${y + H + RISE}`,
      );
    }
    lines.push({ id, path: parts.join("") });
    return middle;
  };
  let x = 0;
  for (const id of roots) {
    const width = measure(id);
    place(id, x, 0);
    x += width + GAP * 2;
  }
  return { placed, at, lines, width: Math.max(W, x - GAP * 2), height: bottom };
}

/** Everyone from the top down to a person, without the person. */
export function managersOf(nodes: ReadonlyMap<string, OrgNode>, id: string): string[] {
  const path: string[] = [];
  for (let at = nodes.get(id)?.parent; at; at = nodes.get(at)?.parent) path.unshift(at);
  return path;
}
