import { Link } from "@vera-ui/react";
import type { ReactElement } from "react";
import { pages } from "@/lib/pages";

/** Other pages worth knowing, each with the line that says what it is for. */
export function Related({ pages: names }: { pages: readonly string[] }): ReactElement {
  return (
    <ul className="my-6 max-w-[68ch] list-none border-border-subtle-01 border-t p-0">
      {names.flatMap((name) => {
        const page = pages.find(({ url }) => url === `/components/${name}` || url === name);
        return page
          ? [
              <li
                key={page.url}
                className="m-0 grid gap-x-4 border-border-subtle-01 border-b py-3 md:grid-cols-[12rem_minmax(0,1fr)]"
              >
                <Link href={page.url} variant="standalone" className="font-medium">
                  {page.title}
                </Link>
                <span className="text-text-secondary">{page.description}</span>
              </li>,
            ]
          : [];
      })}
    </ul>
  );
}
