import { UsersThree } from "@phosphor-icons/react";
import {
  AppHeaderAction,
  Avatar,
  Button,
  type IconComponent,
  Link,
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@vera-ui/react";
import type { ReactElement } from "react";
import { useLook } from "@/lib/look";
import type { Page } from "@/lib/pages";
import { type PersonaId, personaOf, personas } from "@/lib/personas";

/** Chooses whose eyes to read the website with. */
export function ReadAs(): ReactElement {
  const { reader, change } = useLook();
  const persona = personaOf(reader);
  return (
    <Menu>
      <MenuTrigger
        render={
          <AppHeaderAction
            icon={
              persona
                ? ((() => (
                    <Avatar decorative size="md" name={persona.name} image={persona.picture} />
                  )) as unknown as IconComponent)
                : UsersThree
            }
            label={persona ? `Reading as ${persona.first}` : "Read as Somebody"}
          />
        }
      />
      <MenuContent align="end">
        <MenuGroup>
          <MenuGroupLabel>Read as Somebody</MenuGroupLabel>
          <MenuRadioGroup
            value={reader ?? "nobody"}
            onValueChange={(next: string) =>
              change({ reader: next === "nobody" ? null : (next as PersonaId) })
            }
          >
            <MenuRadioItem closeOnClick value="nobody">
              Just You
            </MenuRadioItem>
            {personas.map(({ id, first, kind }) => (
              <MenuRadioItem closeOnClick key={id} value={id}>
                {first}, {kind}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator />
        <MenuLinkItem href="/personas">Who Are They?</MenuLinkItem>
      </MenuContent>
    </Menu>
  );
}

/** What the chosen person would say about this page. Only on the pages of parts. */
export function ReadingAs({ page }: { page: Page }): ReactElement | null {
  const { reader, change } = useLook();
  const persona = personaOf(reader);
  if (!persona || !page.package) return null;
  const { first, name, picture, url, ask } = persona;
  const note = page.suits?.[persona.id];
  return (
    <section
      aria-label={`Reading as ${first}`}
      className="mt-6 flex animate-enter items-start gap-3 rounded-container border border-border-subtle-01 bg-layer-01 p-4 reduced-motion:animate-none"
    >
      <Avatar decorative size="xl" name={name} image={picture} />
      <div className="min-w-0 flex-1">
        <p className="type-body-02">
          {note ? (
            <>
              <strong className="font-semibold">For {first}:</strong> {note}
            </>
          ) : (
            <>
              <strong className="font-semibold">{first} seldom meets this one.</strong> If it does
              come up, ask: {ask}
            </>
          )}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4">
          <Link href={url} variant="standalone">
            Meet {first}
          </Link>
          <Button size="sm" variant="ghost" onClick={() => change({ reader: null })}>
            Read as Myself
          </Button>
        </div>
      </div>
    </section>
  );
}
