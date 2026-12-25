import { Avatar, Button, Link, Meter } from "@vera-ui/react";
import type { ReactElement } from "react";
import { useLook } from "@/lib/look";
import { inOrder, type Page } from "@/lib/pages";
import { type PersonaId, personaOf, personas, TRAITS, type Trait } from "@/lib/personas";

const traits = Object.keys(TRAITS) as Trait[];

/** How one person uses an app: five short bars, each with words beside it. */
export function Traits({
  levels,
  className,
}: {
  levels: Record<Trait, readonly [level: number, words: string]>;
  className?: string;
}): ReactElement {
  return (
    <div className={className}>
      {traits.map((trait) => (
        <Meter
          key={trait}
          label={TRAITS[trait]}
          value={levels[trait][0]}
          max={5}
          chips={5}
          appearance="chips"
          size="sm"
          valueText={levels[trait][1]}
        />
      ))}
    </div>
  );
}

/** The top of a persona's page: who it is, and a way to read everything with their eyes. */
export function PersonaIntro({ of }: { of: PersonaId }): ReactElement | null {
  const { reader, change } = useLook();
  const persona = personaOf(of);
  if (!persona) return null;
  const on = reader === of;
  return (
    <section
      aria-label={persona.name}
      className="grid gap-x-10 gap-y-6 rounded-container border border-border-subtle-01 bg-layer-01 p-6 md:grid-cols-2"
    >
      <div className="flex flex-col items-start">
        <img
          src={persona.picture}
          alt=""
          className="mb-4 size-28 rounded-container"
          width={112}
          height={112}
        />
        <h2 className="type-heading-04">{persona.name}</h2>
        <p className="type-body-02 text-text-secondary">{persona.job}</p>
        <p className="mt-4 mb-5 type-body-02">{persona.line}</p>
        <Button
          className="mt-auto"
          variant={on ? "secondary" : "primary"}
          onClick={() => change({ reader: on ? null : of })}
        >
          {on ? "Read as Myself Again" : `Read This Website as ${persona.first}`}
        </Button>
      </div>
      <Traits levels={persona.traits} className="grid content-between gap-4" />
    </section>
  );
}

/** All five beside each other, one row for each thing that sets them apart. */
export function PersonaTable(): ReactElement {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: people scroll it with the keyboard
    <section aria-label="The Five Compared" tabIndex={0} className="relative mt-8 overflow-x-auto">
      <table className="w-full min-w-[52rem] table-fixed border-collapse text-start">
        <thead>
          <tr className="align-bottom">
            <td className="w-36" />
            {personas.map(({ id, first, name, kind, picture, url }) => (
              <th key={id} scope="col" className="p-3 text-start font-normal">
                <Avatar decorative size="2xl" name={name} image={picture} />
                <span className="mt-2 block type-heading-02">
                  <Link href={url} variant="standalone">
                    {first}
                  </Link>
                </span>
                <span className="type-body-01 text-text-secondary">{kind}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {traits.map((trait) => (
            <tr key={trait} className="border-border-subtle-01 border-t align-top">
              <th scope="row" className="py-3 pe-3 text-start type-heading-compact-01">
                {TRAITS[trait]}
              </th>
              {personas.map(({ id, first, traits: levels }) => (
                <td key={id} className="p-3">
                  <Meter
                    hideLabel
                    label={`${first}, ${TRAITS[trait]}`}
                    value={levels[trait][0]}
                    max={5}
                    chips={5}
                    appearance="chips"
                    size="sm"
                    valueText={levels[trait][1]}
                  />
                  <span aria-hidden="true" className="mt-1.5 block type-body-01">
                    {levels[trait][1]}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** Every part that matters to this person, with the reason. */
export function PersonaParts({ of }: { of: PersonaId }): ReactElement {
  const groups = new Map<string, Page[]>();
  for (const page of inOrder)
    if (page.suits?.[of] && page.group)
      groups.set(page.group, [...(groups.get(page.group) ?? []), page]);
  return (
    <div className="mt-6">
      {[...groups].map(([group, parts]) => (
        <section key={group} aria-label={group} className="mb-8">
          <h3 className="mb-2 type-heading-03">{group}</h3>
          <dl className="border-border-subtle-01 border-t">
            {parts.map(({ url, title, suits }) => (
              <div
                key={url}
                className="grid gap-x-8 gap-y-1 border-border-subtle-01 border-b py-3 md:grid-cols-[12rem_minmax(0,1fr)]"
              >
                <dt className="type-body-02">
                  <Link href={url} variant="standalone" className="font-medium">
                    {title}
                  </Link>
                </dt>
                <dd className="type-body-02">{suits?.[of]}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
