import { Checkbox, Kbd, SectionMessage } from "@vera-ui/react";
import type { ReactElement, ReactNode } from "react";

/** The keys that work a part, and what each one does. */
export function Keys({ rows }: { rows: readonly [keys: string, does: string][] }): ReactElement {
  return (
    <dl className="my-6 max-w-[68ch] border-border-subtle-01 border-t">
      {rows.map(([keys, does]) => (
        <div key={keys} className="flex items-baseline gap-4 border-border-subtle-01 border-b py-2">
          <dt className="flex w-32 shrink-0 flex-wrap items-center gap-1">
            {keys.split(" or ").map((each) => (
              <Kbd key={each} keys={each.split("+")} />
            ))}
          </dt>
          <dd className="min-w-0 flex-1 type-body-01">{does}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Something worth stopping for. */
export function Note({
  title,
  tone = "info",
  children,
}: {
  title?: string;
  tone?: "info" | "warning";
  children: ReactNode;
}): ReactElement {
  return (
    <SectionMessage title={title} tone={tone} className="my-6 max-w-[68ch] [&_p]:m-0">
      {children}
    </SectionMessage>
  );
}

/** Things to go through before a release. The checks are only for now and are not kept. */
export function Checklist({ items }: { items: readonly string[] }): ReactElement {
  return (
    <div className="my-6 grid max-w-[68ch] gap-3">
      {items.map((item) => (
        <Checkbox key={item} label={item} />
      ))}
    </div>
  );
}
