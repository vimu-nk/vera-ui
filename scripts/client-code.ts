/**
 * Marks every built module that needs a browser with "use client". Frameworks with server
 * components, such as Next.js, then know where the browser's part begins. Modules with only plain
 * functions stay free of it, so a server can call them.
 */
export function clientBanner(chunk: { moduleIds: string[]; imports: string[] }): string {
  const drawn = chunk.moduleIds.some((id) => id.endsWith(".tsx"));
  const needsReact = chunk.imports.some((id) => /^(react|@base-ui|@tanstack|@tiptap)\b/.test(id));
  return drawn || needsReact ? '"use client";' : "";
}
