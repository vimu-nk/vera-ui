import { ArrowRight, Check, MagicWand } from "@phosphor-icons/react";
import { type ReactElement, useMemo, useState } from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Select } from "../select/select";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../table/table";
import { TextInput } from "../text-input/text-input";
import { type CheckedRow, closestChoice, type ImportField, repeatedProblems } from "./model";
import { importStepsWords } from "./words";

export interface Fix {
  at: number;
  field: string;
  text: string;
}

const PAGE = 50;

/** What is wrong with the file: the same slip in many rows first, then row by row. */
export function FixStep({
  label,
  rows,
  fields,
  skipped,
  firstLine,
  known,
  updating,
  onUpdatingChange,
  onFix,
  onSkip,
}: {
  label: string;
  rows: readonly CheckedRow[];
  fields: readonly ImportField[];
  skipped: ReadonlySet<number>;
  firstLine: number;
  /** How many are in the system already. */
  known: number;
  updating: boolean;
  onUpdatingChange: (updating: boolean) => void;
  onFix: (fixes: Fix[]) => void;
  onSkip: (rows: number[], skip: boolean) => void;
}): ReactElement {
  const write = useCount();
  const words = useWords("importSteps", importStepsWords);
  const [view, setView] = useState<"wrong" | "all">("wrong");
  const [shown, setShown] = useState(PAGE);
  // The words as they were when the step opened, so a fixed one stays to be seen, or changed again.
  const [unknown] = useState(() => repeatedProblems(rows, fields));
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const grouped = useMemo(
    () => new Set(unknown.flatMap((word) => word.rows.map((at) => `${at}:${word.field.id}`))),
    [unknown],
  );
  /** Rows that had something wrong stay in the list after they are fixed. */
  const [listed] = useState(
    () =>
      new Set(
        rows
          .filter((row) => Object.keys(row.problems).some((id) => !grouped.has(`${row.at}:${id}`)))
          .map((row) => row.at),
      ),
  );
  const isWrong = (row: CheckedRow) =>
    Object.keys(row.problems).some((id) => !grouped.has(`${row.at}:${id}`));
  const list = view === "all" ? rows : rows.filter((row) => listed.has(row.at) || isWrong(row));

  const settle = (word: (typeof unknown)[number], value: string) => {
    const option = word.field.options?.find((each) => each.value === value);
    if (!option) return;
    setChosen({ ...chosen, [`${word.field.id}:${word.text}`]: value });
    onFix(word.rows.map((at) => ({ at, field: word.field.id, text: option.label })));
    announce(words.isNow(word.text, option.label, word.rows.length, write(word.rows.length)));
  };

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {known > 0 && (
        <div className="flex max-w-[52rem] flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-import border border-import-border bg-import-background px-4 py-3">
          <p className="m-0 min-w-0 type-body-compact-01 text-import-title">
            {words.known(known, write(known), label)}
          </p>
          <SegmentedControl
            size="sm"
            aria-label={words.knownLabel(label)}
            options={[
              { value: "update", label: words.updateThem },
              { value: "leave", label: words.leaveThemOut },
            ]}
            value={updating ? "update" : "leave"}
            onValueChange={(next) => onUpdatingChange(next === "update")}
          />
        </div>
      )}
      {unknown.length > 0 && (
        <section aria-labelledby="vera-import-words" className="@container min-w-0 max-w-[52rem]">
          <h3 id="vera-import-words" className="m-0 mb-2 type-heading-compact-02 text-import-title">
            {words.unknownWords}
          </h3>
          <ul className="m-0 list-none rounded-import border border-import-border bg-import-background p-0">
            {unknown.map((word) => {
              const key = `${word.field.id}:${word.text}`;
              const value = chosen[key];
              const guess = value ? undefined : closestChoice(word.field, word.text);
              return (
                <li
                  key={key}
                  className="grid grid-cols-1 items-center gap-x-4 gap-y-2 border-b border-import-divider px-4 py-3 last:border-b-0 @xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,14rem)]"
                >
                  <div className="min-w-0">
                    <div className="truncate type-body-compact-01 font-medium text-import-title">
                      {words.quoted(word.text)}
                    </div>
                    <div className="type-helper-01 text-import-sample">
                      {words.inRows(word.field.label, word.rows.length, write(word.rows.length))}
                    </div>
                  </div>
                  {guess ? (
                    <Button
                      size="sm"
                      variant="subtle"
                      startIcon={<Icon icon={MagicWand} />}
                      onClick={() => settle(word, guess.value)}
                      className="justify-self-start"
                    >
                      {words.use(guess.label)}
                    </Button>
                  ) : (
                    <Icon
                      icon={value ? Check : ArrowRight}
                      size="sm"
                      weight={value ? "bold" : "regular"}
                      className={cn(
                        "@max-xl:hidden",
                        value ? "text-import-match" : "text-import-arrow",
                      )}
                    />
                  )}
                  <Select
                    aria-label={words.choiceFor(word.field.label, word.text)}
                    placeholder={words.chooseField(word.field.label)}
                    items={(word.field.options ?? []).map((option) => ({
                      value: option.value,
                      label: option.label,
                    }))}
                    value={value ?? null}
                    onValueChange={(next) => next && settle(word, String(next))}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <section aria-label={words.rows} className="flex min-w-0 flex-col gap-2">
        <SegmentedControl
          size="sm"
          aria-label={words.rowsToShow}
          options={[
            { value: "wrong", label: words.needsFixing(rows.filter(isWrong).length) },
            { value: "all", label: words.allRows(rows.length) },
          ]}
          value={view}
          onValueChange={(next) => {
            setView(next as "wrong" | "all");
            setShown(PAGE);
          }}
          className="self-start"
        />
        {list.length === 0 ? (
          <p className="m-0 flex items-center gap-2 py-3 type-body-compact-01 text-import-text">
            <Icon icon={Check} size="sm" weight="bold" className="text-import-match" />
            {words.noneNeedsFixing}
          </p>
        ) : (
          <Table label={words.tableLabel(label)} hideLabel>
            <TableHead>
              <tr>
                <TableHeaderCell className="w-px">{words.row}</TableHeaderCell>
                {fields.map((field) => (
                  <TableHeaderCell key={field.id}>{field.label}</TableHeaderCell>
                ))}
                <TableHeaderCell className="w-px">
                  <span className="sr-only">{words.actions}</span>
                </TableHeaderCell>
              </tr>
            </TableHead>
            <TableBody>
              {list.slice(0, shown).map((row) => {
                const out = skipped.has(row.at);
                const line = row.at + firstLine;
                return (
                  <TableRow key={row.at}>
                    <TableCell className="align-top type-code-01 leading-7 text-import-text">
                      {line}
                    </TableCell>
                    {fields.map((field) => (
                      <TableCell key={field.id} className="align-top">
                        <FixCell
                          field={field}
                          line={line}
                          text={row.text[field.id] ?? ""}
                          problem={out ? undefined : row.problems[field.id]}
                          out={out}
                          onFix={(text) => onFix([{ at: row.at, field: field.id, text }])}
                        />
                      </TableCell>
                    ))}
                    <TableCell className="text-end align-top">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onSkip([row.at], !out)}
                        aria-label={out ? words.bringBackRow(line) : words.leaveOutRow(line)}
                      >
                        {out ? words.bringBack : words.leaveOut}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
        {list.length > shown && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShown(shown + PAGE)}
            className="self-start"
          >
            {words.showMore(Math.min(PAGE, list.length - shown), write(list.length))}
          </Button>
        )}
      </section>
    </div>
  );
}

/** Plain text while all is well, and a field with what is wrong when it is not. */
function FixCell({
  field,
  line,
  text,
  problem,
  out,
  onFix,
}: {
  field: ImportField;
  line: number;
  text: string;
  problem: string | undefined;
  out: boolean;
  onFix: (text: string) => void;
}): ReactElement {
  const words = useWords("importSteps", importStepsWords);
  const [draft, setDraft] = useState(text);
  /** Once it had a problem it stays a field, so people can look at it and change it again. */
  const [touched, setTouched] = useState(false);
  if (!problem && !touched)
    return (
      <span
        className={cn(
          "inline-block max-w-56 truncate align-top leading-7",
          out && "text-import-sample line-through",
        )}
      >
        {text || "–"}
      </span>
    );
  const label = words.cell(field.label, line);
  return (
    <div
      style={{ width: `clamp(8rem, ${Math.max(text.length, draft.length) + 7}ch, 18rem)` }}
      className="flex flex-col gap-1"
    >
      {field.type === "choice" ? (
        <Select
          size="sm"
          aria-label={label}
          placeholder={text || words.choose}
          items={(field.options ?? []).map(({ value, label: name }) => ({ value, label: name }))}
          value={field.options?.find((option) => option.label === text)?.value ?? null}
          onValueChange={(next) => {
            const option = field.options?.find((each) => each.value === next);
            setTouched(true);
            if (option) onFix(option.label);
          }}
          className={cn(problem && "border-input-border-invalid")}
        />
      ) : (
        <TextInput
          size="sm"
          aria-label={label}
          aria-invalid={problem ? true : undefined}
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onBlur={() => {
            if (draft === text) return;
            setTouched(true);
            onFix(draft);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            setTouched(true);
            onFix(draft);
          }}
          className={cn(problem && "border-input-border-invalid")}
          endIcon={
            problem ? undefined : <Icon icon={Check} weight="bold" className="text-import-match" />
          }
        />
      )}
      {problem && (
        <span className="type-helper-01 whitespace-normal text-import-problem-text">{problem}</span>
      )}
    </div>
  );
}
