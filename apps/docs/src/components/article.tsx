import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { CodeSnippet, Icon, Link, OnThisPage, type OnThisPageItem, Prose } from "@vera-ui/react";
import type { ReactElement, ReactNode } from "react";
import { importLine } from "@/lib/import-line";
import { inOrder, type Page, sectionOf } from "@/lib/pages";
import { ReadingAs } from "./read-as";
import { WhoItMattersTo } from "./who-it-matters-to";

/** One page of documentation: its name, its text, what is on it, and where to go next. */
export function Article({
  page,
  sections,
  children,
}: {
  page: Page;
  sections: OnThisPageItem[];
  children: ReactNode;
}): ReactElement {
  const shown = page.suits
    ? [...sections, { id: "who-it-matters-to", label: "Who It Matters To" }]
    : sections;
  const at = inOrder.findIndex(({ url }) => url === page.url);
  const before = inOrder[at - 1];
  const after = inOrder[at + 1];
  return (
    <div className="mx-auto grid w-full max-w-[76rem] gap-x-12 px-4 pt-8 pb-16 md:px-8 md:pt-10 xl:grid-cols-[minmax(0,1fr)_13rem]">
      <article className="min-w-0 max-w-[56rem]">
        {sectionOf(page) && (
          <p className="mb-1 type-body-compact-01 text-text-secondary">{sectionOf(page)}</p>
        )}
        <h1 className="type-heading-06 text-balance text-text-primary">{page.title}</h1>
        <p className="mt-3 max-w-[60ch] type-body-02 text-text-secondary">{page.description}</p>
        {page.package && <CodeSnippet className="mt-5 max-w-fit" code={importLine(page)} />}
        <ReadingAs page={page} />
        <OnThisPage items={shown} className="mt-6 xl:hidden md:hidden" />
        <Prose readable={false} className="docs-prose mt-8">
          {children}
        </Prose>
        {page.suits && <WhoItMattersTo suits={page.suits} />}
        <nav
          aria-label="Previous and Next"
          className="mt-16 flex flex-wrap justify-between gap-4 border-border-subtle-01 border-t pt-4"
        >
          {before && (
            <Link href={before.url} variant="standalone" rel="prev">
              <Icon icon={ArrowLeft} size="sm" className="me-1" />
              {before.title}
            </Link>
          )}
          {after && (
            <Link href={after.url} variant="standalone" rel="next" className="ms-auto">
              {after.title}
              <Icon icon={ArrowRight} size="sm" className="ms-1" />
            </Link>
          )}
        </nav>
      </article>
      <aside className="max-xl:hidden">
        <OnThisPage items={shown} display="list" className="sticky top-10" />
      </aside>
    </div>
  );
}
