import { Code } from "@vera-ui/react";
import type { ReactElement } from "react";
import type { PropTable } from "../../build/props";

/** A part's settings, read from its types while the site was built. */
export function Props({
  table,
  title,
}: {
  of: string;
  table: PropTable;
  /** Shown above the table when a page has more than one. */
  title?: string;
}): ReactElement {
  return (
    <section aria-label={`Settings of ${table.name}`} className="my-6">
      {title && <h3>{title}</h3>}
      <dl className="border-border-subtle-01 border-t">
        {table.rows.map((row) => (
          <div
            key={row.name}
            className="grid gap-x-6 gap-y-1 border-border-subtle-01 border-b py-3 md:grid-cols-[13rem_minmax(0,1fr)]"
          >
            <dt className="flex flex-wrap items-baseline gap-2">
              <code className="type-code-02 font-medium text-text-primary">{row.name}</code>
              {row.required && <span className="type-label-01 text-text-error">Required</span>}
            </dt>
            <dd className="min-w-0 type-body-01 text-text-primary">
              {row.description && (
                <p className="max-w-[68ch]">
                  {row.description.split(/`([^`]+)`/).map((part, at) =>
                    at % 2 ? (
                      // biome-ignore lint/suspicious/noArrayIndexKey: the pieces never move
                      <Code key={at}>{part}</Code>
                    ) : (
                      part
                    ),
                  )}
                </p>
              )}
              <p className="mt-1 break-words type-code-01 text-text-secondary">
                {row.type}
                {row.fallback && (
                  <span className="font-sans"> · Usually {row.fallback.replace(/"|`/g, "")}</span>
                )}
              </p>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
