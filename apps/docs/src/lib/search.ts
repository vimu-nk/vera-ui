import type { CommandItem } from "@vera-ui/react";
import { type Page, pages, sectionOf } from "./pages";

type Entries = typeof import("virtual:search")["entries"];

const words = (text: string) =>
  text
    .toLowerCase()
    .split(/[\s\-/,.()]+/)
    .filter(Boolean);

/** The best matches first: names, then other names, then headings, then any word on the page. */
export function find(query: string, entries: Entries, go: (url: string) => void): CommandItem[] {
  const typed = words(query);
  const has = (text: string[]) => typed.every((word) => text.some((each) => each.startsWith(word)));
  const toItem = (page: Page, extra?: Partial<CommandItem>): CommandItem => ({
    id: page.url,
    label: page.title,
    hint: sectionOf(page),
    group: "Pages",
    // The palette checks each result once more, so everything it was found by goes along.
    keywords: typed,
    onSelect: () => go(page.url),
    ...extra,
  });
  if (!typed.length) return pages.map((page) => toItem(page, { group: sectionOf(page) }));

  const byName: CommandItem[] = [];
  const byHeading: CommandItem[] = [];
  const byText: CommandItem[] = [];
  for (const page of pages) {
    const entry = entries.find((each) => each.url === page.url);
    const title = words(page.title);
    if (has(title)) byName.push(toItem(page));
    else {
      const heading = entry?.headings.find(({ label }) => has([...title, ...words(label)]));
      const byKeyword = has([...title, ...page.keywords.flatMap(words)]);
      if (byKeyword) byName.push(toItem(page));
      if (heading)
        byHeading.push(
          toItem(page, {
            id: `${page.url}#${heading.id}`,
            label: heading.label,
            hint: page.title,
            group: "Sections",
            onSelect: () => go(`${page.url}#${heading.id}`),
          }),
        );
      else if (
        !byKeyword &&
        has([...title, ...words(page.description), ...(entry?.words.split(" ") ?? [])])
      )
        byText.push(toItem(page, { group: "Mentioned On" }));
    }
  }
  return [...byName, ...byHeading.slice(0, 8), ...byText.slice(0, 12)];
}
