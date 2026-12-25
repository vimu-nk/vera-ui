/** The height of one part of a document, in pixels, as it stands on paper. */
export interface Measured {
  height: number;
  /** A table can go on over several pages. */
  table?: {
    /** Its header, repeated on every page. */
    head: number;
    rows: readonly number[];
    /** Its totals, which stay with the last row. */
    foot: number;
  };
  /** Starts a new page. */
  breakBefore?: boolean;
}

/** A part on a page. For a table, which rows: `from` up to and without `to`. */
export interface Portion {
  part: number;
  from: number;
  to: number;
  /** The last piece of a table, which has the totals. */
  last: boolean;
}

/**
 * Puts the parts of a document on pages. A part that does not fit goes to the next page whole. A
 * table is cut only between rows, never leaves its header alone at the bottom, and never leaves
 * its totals without a row above them.
 */
export function paginate(
  parts: readonly Measured[],
  /** Room on one page. */
  room: number,
  /** Space between two parts. */
  gap: number,
): Portion[][] {
  const pages: Portion[][] = [[]];
  let used = 0;
  const page = () => pages[pages.length - 1] as Portion[];
  const turn = () => {
    if (page().length === 0) return;
    pages.push([]);
    used = 0;
  };
  const space = () => (page().length === 0 ? 0 : gap);

  parts.forEach((part, index) => {
    if (part.breakBefore) turn();
    const { table } = part;
    if (!table || used + space() + part.height <= room) {
      if (used + space() + part.height > room) turn();
      used += space() + part.height;
      page().push({ part: index, from: 0, to: table?.rows.length ?? 0, last: true });
      return;
    }
    let from = 0;
    const count = table.rows.length;
    while (from < count) {
      // A header with only one row under it, when more are coming, looks like a mistake.
      const few = table.rows.slice(from, from + 2).reduce((sum, h) => sum + h, 0);
      if (used + space() + table.head + few > room) turn();
      let height = used + space() + table.head;
      let to = from;
      while (to < count && height + (table.rows[to] ?? 0) <= room) {
        height += table.rows[to] ?? 0;
        to += 1;
      }
      // A row taller than a page still has to go somewhere.
      if (to === from) {
        height += table.rows[to] ?? 0;
        to += 1;
      }
      if (to === count && height + table.foot > room && to - from > 1) {
        to -= 1;
        height -= table.rows[to] ?? 0;
      }
      const last = to === count;
      page().push({ part: index, from, to, last });
      used = height + (last ? table.foot : 0);
      from = to;
      if (from < count) turn();
    }
  });
  return pages.filter((each, index) => each.length > 0 || index === 0);
}
