import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ReactElement, type ReactNode, useId, useMemo, useState } from "react";
import type { AvatarImage } from "../avatar/avatar";
import { Button } from "../button/button";
import { ChangeList } from "../change-list/change-list";
import { Dialog, DialogClose, DialogContent } from "../dialog/dialog";
import { EmptyValue } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { useWords, withNode } from "../lib/use-words";
import { RadioMark, radioStyles } from "../radio-group/radio-group";
import { RelativeTime } from "../relative-time/relative-time";
import { editConflictWords } from "./words";

export interface ConflictField {
  id: string;
  /** In Title Case: "Job Title". */
  label: string;
  /** The value when this person opened the record. */
  before: unknown;
  /** What this person wants to save. */
  mine: unknown;
  /** What is saved now. */
  theirs: unknown;
  /** How a value looks. By default, as text. */
  format?: (value: unknown) => ReactNode;
}

const same = (a: unknown, b: unknown) =>
  Object.is(a, b) || JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * Puts two versions of one record together. What only one person changed is not in question;
 * `conflicts` are the fields both changed, each to something else.
 */
export function mergeEdits(fields: readonly ConflictField[]): {
  conflicts: ConflictField[];
  onlyMine: ConflictField[];
  onlyTheirs: ConflictField[];
} {
  const conflicts: ConflictField[] = [];
  const onlyMine: ConflictField[] = [];
  const onlyTheirs: ConflictField[] = [];
  for (const field of fields) {
    const iDid = !same(field.before, field.mine);
    const theyDid = !same(field.before, field.theirs);
    if (iDid && theyDid) {
      if (!same(field.mine, field.theirs)) conflicts.push(field);
    } else if (iDid) onlyMine.push(field);
    else if (theyDid) onlyTheirs.push(field);
  }
  return { conflicts, onlyMine, onlyTheirs };
}

export interface EditConflictProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Who saved first. */
  person: { name: string; image?: AvatarImage };
  /** When they saved it. */
  savedAt?: Date | string;
  /** Every field of the record that either of them changed. */
  fields: readonly ConflictField[];
  /** Gets the value to save for each of the fields. */
  onResolve: (values: Record<string, unknown>) => void | Promise<void>;
}

/**
 * Shown when two people changed the same record. Nothing is lost without a choice: only fields
 * that both changed are asked about, side by side, and everything else is put together by itself.
 * If no field was changed by both, save without asking.
 */
export function EditConflict({
  open,
  onOpenChange,
  person,
  savedAt,
  fields,
  onResolve,
}: EditConflictProps): ReactElement {
  const words = useWords("editConflict", editConflictWords);
  const { conflicts, onlyMine, onlyTheirs } = useMemo(() => mergeEdits(fields), [fields]);
  const [picked, setPicked] = useState<Record<string, "mine" | "theirs">>({});
  const [saving, setSaving] = useState(false);
  const [asked, setAsked] = useState(false);
  const first = person.name.split(" ")[0] ?? person.name;
  const left = conflicts.filter((field) => !picked[field.id]).length;
  const all = (which: "mine" | "theirs") =>
    setPicked(Object.fromEntries(conflicts.map((field) => [field.id, which])));
  const show = (field: ConflictField, value: unknown): ReactNode =>
    value === null || value === undefined || value === ""
      ? null
      : field.format
        ? field.format(value)
        : String(value);

  const save = async () => {
    if (left > 0) {
      setAsked(true);
      return;
    }
    const values: Record<string, unknown> = {};
    for (const field of fields)
      values[field.id] = conflicts.includes(field)
        ? field[picked[field.id] ?? "theirs"]
        : onlyMine.includes(field)
          ? field.mine
          : field.theirs;
    setSaving(true);
    try {
      await onResolve(values);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        title={words.title(first)}
        description={
          savedAt
            ? withNode(
                (ago) => words.description(person.name, ago),
                <RelativeTime date={savedAt} format="relative" />,
              )
            : words.description(person.name)
        }
        footer={
          <>
            <span
              role="status"
              className={cn(
                "me-auto type-body-compact-01",
                asked && left > 0 ? "text-field-error" : "text-presence-text",
              )}
            >
              {words.left(left)}
            </span>
            <DialogClose render={<Button variant="ghost" />}>{words.back}</DialogClose>
            <Button onClick={() => void save()} loading={saving}>
              {words.save}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          {conflicts.length > 1 && (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => all("mine")}>
                {words.keepMine}
              </Button>
              <Button size="sm" variant="secondary" onClick={() => all("theirs")}>
                {words.takeTheirs(first)}
              </Button>
            </div>
          )}
          {conflicts.map((field) => (
            <Choice
              key={field.id}
              label={field.label}
              mine={show(field, field.mine)}
              theirs={show(field, field.theirs)}
              before={show(field, field.before)}
              theirName={first}
              value={picked[field.id] ?? null}
              missing={asked && !picked[field.id]}
              onChange={(which) => setPicked({ ...picked, [field.id]: which })}
            />
          ))}
          {onlyTheirs.length > 0 && (
            <section className="flex flex-col gap-2">
              <h3 className="m-0 type-heading-compact-01 text-presence-name">
                {words.alsoChanged(first)}
              </h3>
              <p className="m-0 type-helper-01 text-presence-text">
                {words.notTouched(onlyTheirs.length)}
              </p>
              <ChangeList
                changes={onlyTheirs.map((field) => ({
                  label: field.label,
                  before: show(field, field.before),
                  after: show(field, field.theirs),
                }))}
              />
            </section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Choice({
  label,
  mine,
  theirs,
  before,
  theirName,
  value,
  missing,
  onChange,
}: {
  label: string;
  mine: ReactNode;
  theirs: ReactNode;
  before: ReactNode;
  theirName: string;
  value: "mine" | "theirs" | null;
  missing: boolean;
  onChange: (which: "mine" | "theirs") => void;
}): ReactElement {
  const words = useWords("editConflict", editConflictWords);
  const labelId = useId();
  const beforeId = useId();
  const side = (which: "mine" | "theirs", who: string, content: ReactNode) => (
    // biome-ignore lint/a11y/noLabelWithoutControl: the radio is inside it
    <label
      className={cn(
        "flex min-w-0 cursor-pointer items-start gap-2.5 rounded-presence border bg-presence-choice-background px-3 py-2.5 transition-colors duration-fast-02",
        value === which
          ? "border-presence-choice-border-selected bg-presence-choice-background-selected"
          : "border-presence-choice-border hover:border-presence-choice-border-hover",
        missing && "border-input-border-invalid",
      )}
    >
      <Radio.Root
        value={which}
        className={cn(radioStyles().circle(), "mt-[calc((1lh-1rem)/2)] type-label-01")}
      >
        <RadioMark />
      </Radio.Root>
      <span className="min-w-0">
        <span className="block type-label-01 text-presence-label">{who}</span>
        <span className="block type-body-compact-01 text-presence-value [overflow-wrap:anywhere]">
          {content ?? <EmptyValue label={words.cleared} />}
        </span>
      </span>
    </label>
  );
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <h3 id={labelId} className="m-0 type-heading-compact-01 text-presence-name">
          {label}
        </h3>
        <span id={beforeId} className="type-helper-01 text-presence-text">
          {withNode(words.before, before ?? <EmptyValue />)}
        </span>
      </div>
      <RadioGroup
        aria-labelledby={labelId}
        aria-describedby={beforeId}
        value={value}
        onValueChange={(next) => onChange(next as "mine" | "theirs")}
        className="grid grid-cols-1 gap-2 md:grid-cols-2"
      >
        {side("mine", words.yours, mine)}
        {side("theirs", words.theirs(theirName), theirs)}
      </RadioGroup>
    </section>
  );
}
