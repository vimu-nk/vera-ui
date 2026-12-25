import type { ReactElement, ReactNode } from "react";

/** Shared layout pieces for the Foundations pages. Not part of the library. */
export function Page({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: ReactNode;
}): ReactElement {
  return (
    <div className="mx-auto w-[min(1180px,94vw)] py-8 text-text-primary">
      <p className="type-label-01 text-text-secondary">Vera UI foundations</p>
      <h1 className="mt-1 type-heading-05">{title}</h1>
      <p className="mt-2 max-w-reading type-body-02 text-text-secondary">{lead}</p>
      <div className="mt-8 flex flex-col gap-12">{children}</div>
    </div>
  );
}

export function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}): ReactElement {
  return (
    <section>
      <h2 className="type-heading-03">{title}</h2>
      {note && <p className="mt-1 max-w-reading type-body-01 text-text-secondary">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** A token or utility name. */
export function Token({ children }: { children: ReactNode }): ReactElement {
  return <code className="type-code-01 text-text-secondary">{children}</code>;
}

/** Turns a DTCG token tree into [dotted name, token] pairs, folding $root into its group. */
export function flatten(
  tree: Record<string, unknown>,
  prefix = "",
): [string, Record<string, unknown>][] {
  const out: [string, Record<string, unknown>][] = [];
  for (const [key, value] of Object.entries(tree)) {
    if (key.startsWith("$") && key !== "$root") continue;
    if (!value || typeof value !== "object") continue;
    const name = key === "$root" ? prefix : prefix ? `${prefix}.${key}` : key;
    const node = value as Record<string, unknown>;
    if ("$value" in node) out.push([name, node]);
    else out.push(...flatten(node, name));
  }
  return out;
}

/** A dotted token name as a CSS variable, for example layer.01.hover → var(--vera-color-layer-01-hover). */
export function cssVar(group: string, name: string): string {
  return `var(--vera-${group}-${name.replaceAll(".", "-")})`;
}
