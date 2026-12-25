export interface FlowLink {
  /** The id of a node. */
  from: string;
  to: string;
  value: number;
}
export interface PlacedNode {
  id: string;
  stage: number;
  value: number;
  y: number;
  size: number;
}
export interface PlacedLink extends FlowLink {
  id: string;
  /** The top of the ribbon where it leaves and where it arrives. */
  y0: number;
  y1: number;
  size: number;
}

/**
 * Places the stages of a flow from left to right, and in each stage puts nodes near the ones they
 * come from, so that ribbons cross as little as they can. Links that would go round in a circle
 * are left out.
 */
export function layoutFlow(
  ids: readonly string[],
  links: readonly FlowLink[],
  height: number,
  gap: number,
  fixed: Readonly<Record<string, number>> = {},
): { nodes: PlacedNode[]; links: PlacedLink[]; stages: number } {
  const known = new Set(ids);
  const stage = new Map<string, number>(ids.map((id) => [id, fixed[id] ?? 0]));
  const kept: FlowLink[] = [];
  const reaches = (from: string, to: string): boolean =>
    from === to || kept.some((link) => link.from === from && reaches(link.to, to));
  for (const link of links)
    if (
      link.value > 0 &&
      known.has(link.from) &&
      known.has(link.to) &&
      !reaches(link.to, link.from)
    )
      kept.push(link);
  // Each node goes one stage after the last one that feeds it.
  for (let round = 0; round < ids.length; round += 1) {
    let moved = false;
    for (const { from, to } of kept) {
      const next = (stage.get(from) ?? 0) + 1;
      if (fixed[to] === undefined && (stage.get(to) ?? 0) < next) {
        stage.set(to, next);
        moved = true;
      }
    }
    if (!moved) break;
  }
  const sum = (id: string, side: "from" | "to") =>
    kept.reduce((all, link) => (link[side] === id ? all + link.value : all), 0);
  const nodes = ids
    .map((id) => ({
      id,
      stage: stage.get(id) ?? 0,
      value: Math.max(sum(id, "from"), sum(id, "to")),
      y: 0,
      size: 0,
    }))
    .filter((node) => node.value > 0);
  const stages = Math.max(0, ...nodes.map((node) => node.stage)) + 1;
  const columns = Array.from({ length: stages }, (_, s) => nodes.filter((n) => n.stage === s));
  const scale = Math.min(
    ...columns.map((column) => {
      const all = column.reduce((total, node) => total + node.value, 0);
      return all > 0 ? (height - gap * (column.length - 1)) / all : Number.POSITIVE_INFINITY;
    }),
  );
  for (const node of nodes) node.size = Math.max(2, node.value * scale);
  const stack = (column: PlacedNode[]) => {
    const used = column.reduce((all, node) => all + node.size, 0) + gap * (column.length - 1);
    let at = (height - used) / 2;
    for (const node of column) {
      node.y = at;
      at += node.size + gap;
    }
  };
  const find = new Map(nodes.map((node) => [node.id, node]));
  const middle = (node: PlacedNode, side: "from" | "to") => {
    const other = side === "from" ? "to" : "from";
    let weight = 0;
    let total = 0;
    for (const link of kept) {
      if (link[side] !== node.id) continue;
      const end = find.get(link[other]);
      if (!end) continue;
      weight += link.value;
      total += (end.y + end.size / 2) * link.value;
    }
    return weight ? total / weight : node.y + node.size / 2;
  };
  for (const column of columns) {
    column.sort((a, b) => b.value - a.value);
    stack(column);
  }
  for (let round = 0; round < 6; round += 1) {
    const forward = round % 2 === 0;
    for (const column of forward ? columns : [...columns].reverse()) {
      const spots = new Map(column.map((node) => [node, middle(node, forward ? "to" : "from")]));
      column.sort((a, b) => (spots.get(a) as number) - (spots.get(b) as number));
      stack(column);
    }
  }
  const out = new Map<string, number>();
  const into = new Map<string, number>();
  const y = (id: string) => find.get(id)?.y ?? 0;
  const placed = kept.map((link) => ({
    ...link,
    id: `${link.from} to ${link.to}`,
    y0: 0,
    y1: 0,
    size: link.value * scale,
  }));
  for (const link of [...placed].sort((a, b) => y(a.to) - y(b.to))) {
    const at = out.get(link.from) ?? 0;
    link.y0 = y(link.from) + at;
    out.set(link.from, at + link.size);
  }
  for (const link of [...placed].sort((a, b) => y(a.from) - y(b.from))) {
    const at = into.get(link.to) ?? 0;
    link.y1 = y(link.to) + at;
    into.set(link.to, at + link.size);
  }
  return { nodes, links: placed, stages };
}
