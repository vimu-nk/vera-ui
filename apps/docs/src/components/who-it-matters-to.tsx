import { Avatar, Link } from "@vera-ui/react";
import type { ReactElement } from "react";
import { personas } from "@/lib/personas";

/** The people a part matters to most, at the end of its page. */
export function WhoItMattersTo({ suits }: { suits: Record<string, string> }): ReactElement {
  return (
    <section aria-labelledby="who-it-matters-to" className="mt-14">
      <h2 id="who-it-matters-to" className="type-heading-04 text-text-primary">
        Who It Matters To
      </h2>
      <ul className="mt-4 max-w-[68ch] border-border-subtle-01 border-t">
        {personas
          .filter(({ id }) => suits[id])
          .map(({ id, first, name, kind, picture, url }) => (
            <li key={id} className="flex items-start gap-4 border-border-subtle-01 border-b py-4">
              <Avatar decorative size="xl" name={name} image={picture} />
              <div className="min-w-0">
                <p className="type-body-02">
                  <Link href={url} variant="standalone" className="font-medium">
                    {first}
                  </Link>
                  <span className="text-text-secondary">, {kind}</span>
                </p>
                <p className="mt-0.5 type-body-02">{suits[id]}</p>
              </div>
            </li>
          ))}
      </ul>
    </section>
  );
}
