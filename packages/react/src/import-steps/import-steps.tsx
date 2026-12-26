import { ArrowLeft, ArrowRight, DownloadSimple } from "@phosphor-icons/react";
import {
  Fragment,
  type ReactElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ActionBar } from "../action-bar/action-bar";
import { Button } from "../button/button";
import { downloadText, quoteCell, safeCell } from "../data-table/export";
import { FileUpload } from "../file-upload/file-upload";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { readCsv } from "../lib/csv";
import { isTyping } from "../lib/overlay";
import { useStepMotion } from "../lib/step-motion";
import { useWords, withNode } from "../lib/use-words";
import { ProgressBar } from "../progress-bar/progress-bar";
import { Result } from "../result/result";
import { RollingNumber } from "../rolling-number/rolling-number";
import { SectionMessage } from "../section-message/section-message";
import { Steps } from "../steps/steps";
import { FixStep } from "./fix-step";
import { MatchStep } from "./match-step";
import {
  type CheckedRow,
  checkRows,
  type DateOrder,
  dateOrderOf,
  type ImportField,
  matchColumns,
} from "./model";
import { importStepsWords } from "./words";

export interface ImportRow {
  /** Its line in the file, as a spreadsheet counts them. */
  line: number;
  values: Record<string, unknown>;
  /** It is in the system already, and people chose to update it. */
  update: boolean;
}

export interface ImportOutcome {
  /** How many new records there are now. */
  added: number;
  /** How many records that were there already have been changed. */
  updated?: number;
  /** Rows your server refused, by their line in the file. */
  failed?: readonly { line: number; message: string }[];
}

export interface ImportStepsProps {
  /** What comes in, in Title Case: "Employees". */
  label: string;
  /** What each row can hold. */
  fields: readonly ImportField[];
  /**
   * Which of these are in the system already, by the field in `matchBy`. People then choose to
   * update them or to leave them out.
   */
  findExisting?: (keys: readonly string[]) => Promise<readonly string[]> | readonly string[];
  /** The `id` of the field that tells one record from another: the employee ID. */
  matchBy?: string;
  /** Brings the rows in. Report progress as rows done, and throw when it did not work. */
  onImport: (
    rows: readonly ImportRow[],
    helpers: { onProgress: (done: number) => void },
  ) => Promise<ImportOutcome>;
  /** After it is done: a button that shows what came in. */
  doneAction?: ReactNode;
  /** The most rows in one file. @default 10000 */
  maxRows?: number;
  className?: string;
}

type Step = "upload" | "match" | "fix" | "import";
interface Source {
  name: string;
  table: string[][];
}

const STEPS: readonly Step[] = ["upload", "match", "fix", "import"];

/**
 * Brings a spreadsheet in, in four steps: upload it, match its columns, fix what is wrong, and
 * import. Columns match themselves where the names or the values make it clear. A wrong word is
 * fixed once for every row that has it, and nothing goes in before people have seen it.
 */
export function ImportSteps({
  label,
  fields,
  findExisting,
  matchBy,
  onImport,
  doneAction,
  maxRows = 10_000,
  className,
}: ImportStepsProps): ReactElement {
  const write = useCount();
  const words = useWords("importSteps", importStepsWords);
  const { locale } = useFormat();
  const [step, setStep] = useState<Step>("upload");
  const [source, setSource] = useState<Source | null>(null);
  const [named, setNamed] = useState(true);
  const [map, setMap] = useState<(string | null)[]>([]);
  const [orders, setOrders] = useState<Record<string, DateOrder>>({});
  const [fixes, setFixes] = useState<Record<number, Record<string, string>>>({});
  const [skipped, setSkipped] = useState<ReadonlySet<number>>(new Set());
  const [existing, setExisting] = useState<ReadonlySet<string>>(new Set());
  const [updating, setUpdating] = useState(true);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<ImportOutcome | null>(null);
  const [round, setRound] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const last = useRef(step);
  const play = useStepMotion("x");

  useLayoutEffect(() => {
    if (last.current === step) return;
    const forward = STEPS.indexOf(step) > STEPS.indexOf(last.current);
    last.current = step;
    heading.current?.focus({ preventScroll: true });
    play(forward ? 1 : -1, body.current);
  }, [step, play]);

  const firstLine = named ? 2 : 1;
  const rows = useMemo(() => source?.table.slice(named ? 1 : 0) ?? [], [source, named]);
  const names = useMemo(() => {
    const width = Math.max(0, ...(source?.table.map((row) => row.length) ?? []));
    return Array.from({ length: width }, (_, i) =>
      named ? source?.table[0]?.[i] || words.column(i + 1) : words.column(i + 1),
    );
  }, [source, named, words]);
  const samples = useMemo(
    () => names.map((_, column) => rows.slice(0, 200).map((row) => row[column] ?? "")),
    [names, rows],
  );

  const orderFor = (columns: readonly (string | null)[], cells: readonly (readonly string[])[]) => {
    const found: Record<string, DateOrder> = {};
    columns.forEach((id, column) => {
      const field = fields.find((each) => each.id === id);
      if (id && field?.type === "date") found[id] = dateOrderOf(cells[column] ?? [], locale).order;
    });
    return found;
  };

  const begin = (next: Source, withNames = true) => {
    const cells = next.table.slice(withNames ? 1 : 0);
    if (cells.length === 0) {
      setProblem(words.nothingInFile);
      return;
    }
    if (cells.length > maxRows) {
      setProblem(words.tooManyRows(cells.length, write(cells.length), write(maxRows)));
      return;
    }
    const width = Math.max(...next.table.map((row) => row.length));
    const columns = Array.from({ length: width }, (_, i) => i);
    const taken = columns.map((i) => cells.slice(0, 200).map((row) => row[i] ?? ""));
    const matched = matchColumns(
      columns.map((i) => (withNames ? (next.table[0]?.[i] ?? "") : "")),
      taken,
      fields,
    );
    setProblem(null);
    setSource(next);
    setNamed(withNames);
    setMap(matched);
    setOrders(orderFor(matched, taken));
    setFixes({});
    setSkipped(new Set());
    setStep("match");
  };

  // Cells copied from a spreadsheet can be pasted straight onto the first step.
  const start = useRef(begin);
  start.current = begin;
  const pasted = words.pasted;
  useEffect(() => {
    if (step !== "upload") return;
    const onPaste = (event: ClipboardEvent) => {
      if (isTyping(event as unknown as globalThis.KeyboardEvent)) return;
      const text = event.clipboardData?.getData("text/plain") ?? "";
      if (!/[\t,;\n]/.test(text)) return;
      event.preventDefault();
      start.current({ name: pasted, table: readCsv(text) });
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [step, pasted]);

  const checked = useMemo<CheckedRow[]>(
    () =>
      step === "upload" || step === "match"
        ? []
        : checkRows({ rows, map, fields, fixes, orders, skipped, firstLine, words, locale }),
    [step, rows, map, fields, fixes, orders, skipped, firstLine, words, locale],
  );
  const keyOf = (row: CheckedRow) => (matchBy ? String(row.values[matchBy] ?? "") : "");
  const isKnown = (row: CheckedRow) => existing.has(keyOf(row).toLowerCase());
  const kept = checked.filter((row) => !skipped.has(row.at));
  const wrong = kept.filter((row) => Object.keys(row.problems).length > 0);
  const known = kept.filter((row) => matchBy && isKnown(row));
  const ready = kept.filter(
    (row) => Object.keys(row.problems).length === 0 && (updating || !isKnown(row)),
  );
  const missing = fields.filter((field) => field.required && !map.includes(field.id));

  const toFix = async () => {
    if (missing.length > 0) {
      setProblem(
        words.chooseColumn(missing.map((field) => field.label).join(", "), missing.length),
      );
      return;
    }
    setProblem(null);
    const column = matchBy ? map.indexOf(matchBy) : -1;
    if (findExisting && column >= 0) {
      setBusy(true);
      try {
        const keys = [...new Set(rows.map((row) => row[column] ?? "").filter(Boolean))];
        const found = await findExisting(keys);
        setExisting(new Set(found.map((key) => key.toLowerCase())));
      } catch {
        setProblem(words.checkFailed(label));
        return;
      } finally {
        setBusy(false);
      }
    }
    setRound((value) => value + 1);
    setStep("fix");
  };

  const bring = async () => {
    if (wrong.length > 0) {
      setProblem(words.stillWrong(wrong.length, write(wrong.length)));
      return;
    }
    setProblem(null);
    setProgress(0);
    setStep("import");
    try {
      const result = await onImport(
        ready.map((row) => ({
          line: row.at + firstLine,
          values: row.values,
          update: Boolean(matchBy) && isKnown(row),
        })),
        { onProgress: setProgress },
      );
      setOutcome(result);
    } catch (error) {
      setProblem(error instanceof Error && error.message ? error.message : words.stopped);
      setStep("fix");
    } finally {
      setProgress(null);
    }
  };

  const again = () => {
    setSource(null);
    setOutcome(null);
    setExisting(new Set());
    setStep("upload");
  };

  const template = () => {
    const line = (cells: string[]) => cells.map((cell) => quoteCell(safeCell(cell))).join(",");
    downloadText(
      `\uFEFF${line(fields.map((field) => field.label))}\r\n${line(fields.map((field) => field.example ?? ""))}\r\n`,
      `${words.templateFile(label)}.csv`,
    );
  };

  /** What did not come in, as a file to work on later, with the reason in the last column. */
  const refused = new Map(outcome?.failed?.map((each) => [each.line - firstLine, each.message]));
  const left = checked.filter(
    (row) => skipped.has(row.at) || refused.has(row.at) || (!updating && isKnown(row)),
  );
  const downloadLeft = () => {
    const line = (cells: readonly string[]) =>
      cells.map((cell) => quoteCell(safeCell(cell))).join(",");
    const lines = left.map((row) =>
      line([
        ...names.map((_, column) => {
          const id = map[column];
          return (id ? row.text[id] : undefined) ?? rows[row.at]?.[column] ?? "";
        }),
        refused.get(row.at) ?? Object.values(row.problems).join(" ") ?? "",
      ]),
    );
    downloadText(
      `\uFEFF${[line([...names, words.reason]), ...lines].join("\r\n")}\r\n`,
      `${words.leftOutFile(label)}.csv`,
    );
  };

  const title = (text: string, more: ReactNode) => (
    <div className="flex flex-col gap-1">
      <h2
        ref={heading}
        tabIndex={-1}
        className="m-0 type-heading-03 text-import-title outline-none"
      >
        {text}
      </h2>
      <div className="max-w-[44rem] type-body-01 text-import-text">{more}</div>
    </div>
  );
  const alert = problem && (
    <SectionMessage tone="danger" headingLevel={3} live>
      {problem}
    </SectionMessage>
  );

  return (
    <div className={cn("flex min-w-0 flex-1 flex-col gap-8", className)}>
      <Steps
        steps={STEPS.map((each) => ({
          id: each,
          label: words[each],
          description: each === "upload" && step !== "upload" ? source?.name : undefined,
        }))}
        current={step}
        complete={outcome !== null}
        onStepSelect={
          step === "import" || busy
            ? undefined
            : (id) => {
                setProblem(null);
                setStep(id as Step);
              }
        }
        aria-label={words.importNamed(label)}
      />
      <div ref={body} className="flex min-w-0 flex-1 flex-col gap-6">
        {step === "upload" && (
          <>
            {title(words.uploadTitle(label), words.uploadText)}
            {alert}
            <FileUpload
              accept=".csv,.tsv,.txt"
              multiple={false}
              aria-label={words.file(label)}
              hint={words.fileHint(write(maxRows))}
              onFilesChange={(files) => {
                const chosen = files.find((file) => file.status !== "error");
                if (!chosen) return;
                chosen.file.text().then(
                  (text) => begin({ name: chosen.file.name, table: readCsv(text) }),
                  () => setProblem(words.notReadable),
                );
              }}
            />
            <div>
              <Button variant="ghost" onClick={template} startIcon={<Icon icon={DownloadSimple} />}>
                {words.template}
              </Button>
            </div>
          </>
        )}
        {step === "match" && source && (
          <>
            {title(words.matchTitle, words.matchText(map.filter(Boolean).length, names.length))}
            {alert}
            <MatchStep
              names={names}
              samples={samples}
              map={map}
              fields={fields}
              missing={problem ? [] : missing}
              orders={orders}
              named={named}
              onNamedChange={(next) => begin(source, next)}
              onOrderChange={(id, order) => setOrders({ ...orders, [id]: order })}
              onMapChange={(column, id) => {
                // A field takes one column, so it leaves the one it had.
                const next = map.map((each, i) => (i === column ? id : each === id ? null : each));
                setMap(next);
                setOrders({ ...orderFor(next, samples), ...orders });
                setProblem(null);
              }}
            />
          </>
        )}
        {step === "fix" && (
          <>
            {title(
              wrong.length > 0 ? words.fixTitle : words.rightTitle,
              wrong.length > 0
                ? words
                    .fixText("{1}", "{2}")
                    .split(/(\{[12]\})/)
                    .map((piece) => {
                      const fine = piece === "{1}";
                      if (!fine && piece !== "{2}") return piece;
                      const rows = fine ? kept.length - wrong.length : wrong.length;
                      return (
                        <Fragment key={piece}>
                          {withNode(
                            (slot) => (fine ? words.rowsFine : words.rowsWrong)(rows, slot),
                            <RollingNumber value={rows} />,
                          )}
                        </Fragment>
                      );
                    })
                : words.canComeIn(ready.length, write(ready.length)),
            )}
            {alert}
            <FixStep
              key={round}
              label={label}
              rows={checked}
              fields={fields.filter((field) => map.includes(field.id))}
              skipped={skipped}
              firstLine={firstLine}
              known={known.length}
              updating={updating}
              onUpdatingChange={setUpdating}
              onFix={(changes) => {
                const next = { ...fixes };
                for (const { at, field, text } of changes)
                  next[at] = { ...next[at], [field]: text };
                setFixes(next);
                setProblem(null);
              }}
              onSkip={(ats, skip) => {
                const next = new Set(skipped);
                for (const at of ats) {
                  if (skip) next.add(at);
                  else next.delete(at);
                }
                setSkipped(next);
                setProblem(null);
              }}
            />
          </>
        )}
        {step === "import" &&
          (outcome ? (
            <Result
              status={refused.size > 0 ? "warning" : "success"}
              title={words.imported(label)}
              headingLevel={2}
              actions={
                <>
                  {doneAction}
                  {left.length > 0 && (
                    <Button
                      variant="secondary"
                      onClick={downloadLeft}
                      startIcon={<Icon icon={DownloadSimple} />}
                    >
                      {words.downloadLeftOut(left.length, write(left.length))}
                    </Button>
                  )}
                  <Button variant="ghost" onClick={again}>
                    {words.importAnother}
                  </Button>
                </>
              }
            >
              {[
                words.added(outcome.added, write(outcome.added)),
                outcome.updated ? words.updated(outcome.updated, write(outcome.updated)) : "",
                left.length > 0 ? words.leftOut(left.length, write(left.length)) : "",
              ]
                .filter(Boolean)
                .join(", ")}
              .
            </Result>
          ) : (
            <div className="mx-auto flex w-full max-w-md flex-col gap-2 py-12">
              <ProgressBar
                label={words.importing(label)}
                value={progress}
                max={Math.max(1, ready.length)}
                description={words.progress(
                  write(progress ?? 0),
                  ready.length,
                  write(ready.length),
                )}
              />
            </div>
          ))}
      </div>
      {(step === "match" || step === "fix") && (
        <ActionBar
          label={words.buttons}
          start={
            <Button
              variant="ghost"
              startIcon={<Icon icon={ArrowLeft} />}
              onClick={() => {
                setProblem(null);
                setStep(step === "fix" ? "match" : "upload");
              }}
            >
              {words.back}
            </Button>
          }
          note={
            step === "fix" && skipped.size > 0
              ? words.willBeLeftOut(skipped.size, write(skipped.size))
              : undefined
          }
        >
          {step === "fix" && wrong.length > 0 && (
            <Button
              variant="secondary"
              onClick={() => {
                setSkipped(new Set([...skipped, ...wrong.map((row) => row.at)]));
                setProblem(null);
              }}
            >
              {words.leaveOutRows(wrong.length, write(wrong.length))}
            </Button>
          )}
          {step === "match" ? (
            <Button
              loading={busy}
              onClick={() => void toFix()}
              endIcon={<Icon icon={ArrowRight} />}
            >
              {words.continue}
            </Button>
          ) : (
            <Button
              onClick={() => void bring()}
              disabled={ready.length === 0 && wrong.length === 0}
            >
              {words.importRows(ready.length, write(ready.length))}
            </Button>
          )}
        </ActionBar>
      )}
    </div>
  );
}
