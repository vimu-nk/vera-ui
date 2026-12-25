import { Link } from "@vera-ui/react";
import type { ReactElement } from "react";
import { pagesUnder } from "@/lib/pages";

/** Every page under this one, with a line on what it is for. */
export function PageList({ of }: { of: string }): ReactElement {
  return (
    <dl className="not-prose mt-8 border-border-subtle-01 border-t">
      {pagesUnder(of).map(({ url, title, description }) => (
        <div
          key={url}
          className="grid gap-x-8 gap-y-1 border-border-subtle-01 border-b py-3.5 md:grid-cols-[14rem_minmax(0,1fr)]"
        >
          <dt className="type-body-02">
            <Link href={url} variant="standalone" className="font-medium">
              {title}
            </Link>
          </dt>
          <dd className="type-body-02 text-text-secondary">{description}</dd>
        </div>
      ))}
    </dl>
  );
}
