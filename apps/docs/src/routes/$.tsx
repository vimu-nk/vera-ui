import { createFileRoute, notFound } from "@tanstack/react-router";
import type { OnThisPageItem } from "@vera-ui/react";
import { type ReactNode, Suspense, use } from "react";
import { Article } from "@/components/article";
import { parts } from "@/components/mdx";
import { content } from "@/lib/content";
import { pages } from "@/lib/pages";

export const Route = createFileRoute("/$")({
  loader: async ({ params }) => {
    const url = `/${(params._splat ?? "").replace(/\/$/, "")}`;
    const page = pages.find((each) => each.url === url);
    if (!page) throw notFound();
    await content.getPage(page.file)?.preload();
    return page;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} · Vera UI` },
          { name: "description", content: loaderData.description },
        ]
      : [],
  }),
  component: Page,
});

function Page() {
  return (
    <Suspense>
      <Content />
    </Suspense>
  );
}

/** Headings can hold code and other marks. The list on the side shows their plain words. */
function plain(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plain).join("");
  if (node && typeof node === "object" && "props" in node)
    return plain((node.props as { children?: ReactNode }).children);
  return "";
}

function Content() {
  const page = Route.useLoaderData();
  const doc = content.getPage(page.file);
  if (!doc) throw notFound();
  const { toc } = use(doc.load());
  const sections = toc
    .filter(({ depth }) => depth <= 3)
    .map(
      ({ title, url, depth }): OnThisPageItem => ({
        id: url.slice(1),
        label: plain(title),
        level: depth > 2 ? 2 : 1,
      }),
    );
  const Body = doc.body;
  return (
    <Article page={page} sections={sections}>
      <Body components={parts} />
    </Article>
  );
}
