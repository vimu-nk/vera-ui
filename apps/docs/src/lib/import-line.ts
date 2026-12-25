import type { PageInfo } from "../../build/site";

/** Groups whose entry has another name than the group. */
const ENTRIES: Record<string, string> = { Tables: "data-table" };

/** Shown with the layout, but every app has them, so they come from the core. */
const CORE = ["Divider", "ScrollArea"];

/** The line that imports a part. A part of the main package comes from its group's own entry. */
export const importLine = (
  page: Pick<PageInfo, "package" | "group" | "parts" | "title">,
): string => {
  const names = page.parts ?? [page.title.replace(/[\s-]/g, "")];
  const entry = CORE.includes(names[0] ?? "")
    ? "/core"
    : page.package === "@vera-ui/react" && page.group
      ? `/${ENTRIES[page.group] ?? page.group.toLowerCase().replaceAll(" ", "-")}`
      : "";
  return `import { ${names.join(", ")} } from "${page.package}${entry}";`;
};
