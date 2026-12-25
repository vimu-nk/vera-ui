import { PencilSimple } from "@phosphor-icons/react";
import { type ReactElement, useEffect, useRef } from "react";
import { Avatar } from "../avatar/avatar";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { announce } from "../live-announcer/live-announcer";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { RelativeTime } from "../relative-time/relative-time";

export interface PresentPerson {
  id: string;
  name: string;
  image?: string;
  /** Their role or team. */
  description?: string;
  /** @default "viewing" */
  doing?: "viewing" | "editing";
  /** Where they are editing, in Title Case: "Pay Details". */
  part?: string;
  since?: Date | string;
}

export interface RecordPresenceProps {
  /** Everybody else who has this record open. Leave the person who is looking out of it. */
  people: readonly PresentPerson[];
  /** How many faces to draw before +N. @default 3 */
  max?: number;
  className?: string;
}

const firstName = (name: string) => name.split(" ")[0] ?? name;

/** "Diana is editing Pay Details", or nothing while nobody edits. */
function editingWords(people: readonly PresentPerson[]): string | null {
  const [first, ...rest] = people.filter((person) => person.doing === "editing");
  if (!first) return null;
  if (rest.length === 0)
    return `${firstName(first.name)} is editing${first.part ? ` ${first.part}` : ""}`;
  if (rest.length === 1)
    return `${firstName(first.name)} and ${firstName(rest[0]?.name ?? "")} are editing`;
  return `${rest.length + 1} people are editing`;
}

/**
 * Who else has this record open right now. Faces of those who only look are quiet; whoever is
 * changing something has a pencil, and it says where. Put it in the Page Header, beside the
 * title. With nobody else there it takes no room.
 */
export function RecordPresence({
  people,
  max = 3,
  className,
}: RecordPresenceProps): ReactElement | null {
  const words = editingWords(people);
  // Someone starting to edit matters to a person who is about to do the same.
  const told = useRef(words);
  useEffect(() => {
    if (told.current === words) return;
    told.current = words;
    if (words) announce(`${words}.`);
  }, [words]);
  if (people.length === 0) return null;

  // Whoever is editing comes first.
  const sorted = [...people].sort(
    (a, b) => Number(b.doing === "editing") - Number(a.doing === "editing"),
  );
  const shown = sorted.slice(0, sorted.length - max === 1 ? max + 1 : max);
  const rest = sorted.length - shown.length;
  const names = `${sorted.length} ${sorted.length === 1 ? "Other Person" : "Others"} Here`;
  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          "inline-flex h-control-md min-w-0 cursor-pointer items-center gap-2 rounded-presence px-1.5 outline-none transition-colors duration-fast-02",
          "hover:bg-button-ghost-background-hover focus-visible:outline-2 focus-visible:outline-focus",
          className,
        )}
      >
        <span className="flex shrink-0" aria-hidden="true">
          {shown.map((person, index) => (
            <span
              key={person.id}
              style={{ zIndex: shown.length - index }}
              className="relative animate-pop rounded-full outline-2 outline-presence-edge not-first:-ms-1.5 reduced-motion:animate-none"
            >
              <Avatar name={person.name} image={person.image} size="md" accent="auto" decorative />
              {person.doing === "editing" && (
                <span className="absolute -end-0.5 -bottom-0.5 flex size-3.5 items-center justify-center rounded-full bg-presence-editing text-presence-editing-mark outline-2 outline-presence-edge">
                  <Icon icon={PencilSimple} size={9} weight="fill" />
                </span>
              )}
            </span>
          ))}
          {rest > 0 && (
            <span className="ms-1 self-center type-label-01 text-presence-text tabular-nums">
              +{rest}
            </span>
          )}
        </span>
        <span className="sr-only">{names}. </span>
        {words && (
          <span className="min-w-0 truncate type-body-compact-01 text-presence-text max-md:sr-only">
            {words}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent title={names} align="end" width="sm">
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {sorted.map((person) => (
            <li key={person.id} className="flex items-center gap-2.5">
              <Avatar name={person.name} image={person.image} size="lg" accent="auto" decorative />
              <span className="min-w-0 flex-1">
                <span className="block truncate type-body-compact-01 font-medium text-presence-name">
                  {person.name}
                </span>
                <span className="block type-helper-01 text-presence-text">
                  {person.doing === "editing"
                    ? person.part
                      ? `Editing ${person.part}`
                      : "Editing"
                    : (person.description ?? "Looking")}
                  {person.since && (
                    <>
                      {" · "}
                      <RelativeTime date={person.since} format="relative" interactive={false} />
                    </>
                  )}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
