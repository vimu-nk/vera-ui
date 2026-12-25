const SEPARATORS = [",", ";", "\t", "|"] as const;

/** The mark between the cells: whichever is most common in the first line, outside quotes. */
export function separatorOf(text: string): string {
  let quoted = false;
  const counts = new Map<string, number>();
  for (const char of text) {
    if (char === '"') quoted = !quoted;
    else if (quoted) continue;
    else if (char === "\n") break;
    else if ((SEPARATORS as readonly string[]).includes(char))
      counts.set(char, (counts.get(char) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ",";
}

/**
 * Reads a CSV or TSV file, or cells copied from a spreadsheet. Cells in quotes can hold the
 * separator, new lines and doubled quotes. Rows with nothing in them are left out.
 */
export function readCsv(source: string): string[][] {
  // Excel puts a byte order mark in front.
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const separator = separatorOf(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const endRow = () => {
    row.push(cell.trim());
    cell = "";
    if (row.some(Boolean)) rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else quoted = false;
    } else if (char === '"' && cell.trim() === "") {
      quoted = true;
      cell = "";
    } else if (char === separator) {
      row.push(cell.trim());
      cell = "";
    } else if (char === "\n") endRow();
    else cell += char;
  }
  if (cell || row.length > 0) endRow();
  return rows;
}
