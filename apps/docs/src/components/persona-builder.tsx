import { CopyButton, Field, Select, TextArea, TextInput } from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { type PersonaId, personaOf, personas, TRAITS, type Trait } from "@/lib/personas";
import { Traits } from "./personas";

/** What each step from 1 to 5 means, in words. */
const LEVELS: Record<Trait, readonly string[]> = {
  often: ["Twice a year", "Twice a month", "Every week", "Every day", "All day"],
  long: ["A minute or two", "Twenty minutes", "An hour", "Half a day", "The whole day"],
  knows: ["Not at all", "A little", "What they need", "Very well", "By heart"],
  much: ["One thing", "A few things", "A list", "A long list", "Thousands of rows"],
  phone: ["Never", "Now and then", "Half the time", "Mostly", "Always"],
};

/** One question about every screen, for the lower and for the upper end of each scale. */
const ASK: Record<Trait, readonly [low: string, high: string]> = {
  often: [
    "Would they know what to do if they had forgotten everything?",
    "Which key does it, and is it the same everywhere?",
  ],
  long: [
    "Can it be finished in one go, in under a minute?",
    "Is it easy on the eyes after four hours?",
  ],
  knows: [
    "Does every word explain itself?",
    "Can they skip the help, the tour and the confirmation?",
  ],
  much: [
    "Is the one thing that matters the largest on the screen?",
    "Can they sort, filter and do many at once?",
  ],
  phone: [
    "Does it use the whole width of a large screen?",
    "Can it be done with one thumb, with a weak signal?",
  ],
};

const traits = Object.keys(TRAITS) as Trait[];
type Levels = Record<Trait, number>;

const levelsOf = (id: PersonaId): Levels => {
  const from = personaOf(id)?.traits;
  return Object.fromEntries(traits.map((trait) => [trait, from?.[trait][0] ?? 3])) as Levels;
};

/** The levels far from the middle say the most, so only those become questions. */
const questions = (levels: Levels) =>
  traits.flatMap((trait) =>
    levels[trait] === 3 ? [] : [levels[trait] < 3 ? ASK[trait][0] : ASK[trait][1]],
  );

/** Makes a persona for the reader's own app, and gives it to them as text. */
export function PersonaBuilder(): ReactElement {
  const [base, setBase] = useState<PersonaId>("operator");
  const [levels, setLevels] = useState(() => levelsOf("operator"));
  const [name, setName] = useState("Diana Shaw");
  const [job, setJob] = useState("Books the vans for four depots");
  const [wants, setWants] = useState(
    "Every van out by 7:00 AM, and nobody calling to ask which one.",
  );
  const [trouble, setTrouble] = useState("Changes come by phone while she is in the middle of it.");
  const asks = questions(levels);
  const words = (trait: Trait) => LEVELS[trait][levels[trait] - 1] ?? "";
  const markdown = [
    `# ${name || "Somebody"}`,
    job,
    `**Wants:** ${wants}`,
    `**What gets in the way:** ${trouble}`,
    traits.map((trait) => `- ${TRAITS[trait]}: ${words(trait)}`).join("\n"),
    `## Ask This About Every Screen\n\n${asks.map((ask) => `- ${ask}`).join("\n")}`,
  ].join("\n\n");
  return (
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
      <div className="grid gap-5">
        <Field label="Most Like">
          <Select
            value={base}
            onValueChange={(next) => {
              if (!next) return;
              setBase(next);
              setLevels(levelsOf(next));
            }}
            items={personas.map(({ id, first, kind }) => ({
              value: id,
              label: `${first}, ${kind}`,
            }))}
          />
        </Field>
        <Field label="Name" description="A name makes people talk about somebody, not about users.">
          <TextInput value={name} onChange={(event) => setName(event.currentTarget.value)} />
        </Field>
        <Field label="What They Do">
          <TextInput value={job} onChange={(event) => setJob(event.currentTarget.value)} />
        </Field>
        {traits.map((trait) => (
          <Field key={trait} label={TRAITS[trait]}>
            <Select
              value={String(levels[trait])}
              onValueChange={(next) => setLevels({ ...levels, [trait]: Number(next) })}
              items={LEVELS[trait].map((label, at) => ({ value: String(at + 1), label }))}
            />
          </Field>
        ))}
        <Field label="What They Want">
          <TextArea value={wants} onChange={(event) => setWants(event.currentTarget.value)} />
        </Field>
        <Field label="What Gets in the Way">
          <TextArea value={trouble} onChange={(event) => setTrouble(event.currentTarget.value)} />
        </Field>
      </div>
      <section
        aria-label="Your Persona"
        className="grid gap-5 rounded-container border border-border-subtle-01 bg-layer-01 p-6 lg:sticky lg:top-10"
      >
        <div>
          <h2 className="type-heading-04 break-words">{name || "Somebody"}</h2>
          <p className="type-body-02 text-text-secondary">{job}</p>
        </div>
        <Traits
          className="grid gap-3"
          levels={
            Object.fromEntries(
              traits.map((trait) => [trait, [levels[trait], words(trait)]]),
            ) as Record<Trait, [number, string]>
          }
        />
        <div>
          <h3 className="type-heading-02">Wants</h3>
          <p className="type-body-02">{wants}</p>
        </div>
        <div>
          <h3 className="type-heading-02">What Gets in the Way</h3>
          <p className="type-body-02">{trouble}</p>
        </div>
        <div>
          <h3 className="type-heading-02">Ask This About Every Screen</h3>
          <ul className="mt-1 list-disc ps-5 type-body-02">
            {asks.map((ask) => (
              <li key={ask}>{ask}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton variant="primary" label="Copy as Text" value={markdown} />
          <CopyButton
            variant="secondary"
            label="Copy for an AI Tool"
            value={`Keep this person in mind for every screen you build in this app. Before you finish, answer the questions at the end for the screen you made.\n\n${markdown}`}
          />
        </div>
      </section>
    </div>
  );
}
