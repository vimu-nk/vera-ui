import { ArrowLeft, ArrowRight, PencilSimple } from "@phosphor-icons/react";
import {
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ActionBar } from "../action-bar/action-bar";
import { Button } from "../button/button";
import { Form } from "../form/form";
import { Icon } from "../icon/icon";
import { type KeyValueItem, KeyValueList } from "../key-value-list/key-value-list";
import { cn } from "../lib/cn";
import { useStepMotion } from "../lib/step-motion";
import { RelativeTime } from "../relative-time/relative-time";
import { SectionMessage } from "../section-message/section-message";
import { Steps } from "../steps/steps";

/** Every answer so far, by the `name` of its field. */
export type WizardValues = Record<string, unknown>;

/**
 * What a check found: nothing when all is well, a sentence for the whole step, or a sentence for
 * each field by its `name`.
 */
export type WizardProblem = string | Record<string, string> | null | undefined;

export interface WizardStep {
  id: string;
  /** Two or three words, in Title Case: "Pay Details". */
  label: string;
  /** A sentence under the title: what you ask here and why. */
  description?: ReactNode;
  /** Fields with a `name`. As a function it gets every answer so far. */
  content: ReactNode | ((values: WizardValues) => ReactNode);
  /** Lets a table or Repeating Rows use the whole width. Fields read better in a narrow column. */
  wide?: boolean;
  /** People can leave it out. */
  optional?: boolean;
  /** Return false to leave the step out, because of an earlier answer. */
  applies?: (values: WizardValues) => boolean;
  /** Runs after the fields have checked themselves, for what only your server knows. */
  check?: (values: WizardValues) => WizardProblem | Promise<WizardProblem>;
  /** What was answered, for the review: a list of labels and values, or your own part. */
  summary?: (values: WizardValues) => readonly KeyValueItem[] | ReactElement;
  /** A few words under the step once it is done: "Monthly, bank transfer". */
  chosen?: (values: WizardValues) => ReactNode;
}

/** The last step, where people read everything once more. */
export const REVIEW = "review";

export interface WizardProps {
  /** The steps, in order. */
  steps: readonly WizardStep[];
  /** Names the steps for screen readers: "New Employee Steps". */
  label: string;
  /** Answers to start with, such as those of a saved draft. */
  defaultValues?: WizardValues;
  /** The step to start on. Those before it count as done. */
  defaultStep?: string;
  /** Called with the `id` of the step people went to. */
  onStepChange?: (step: string) => void;
  /**
   * Gets every answer, without those of steps that no longer apply. Return a sentence, or throw
   * an error, when it did not work: people stay on the review and nothing is lost.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: a function with no answer is fine here
  onFinish: (values: WizardValues) => void | string | Promise<void | string>;
  /** Says what happens: "Add Employee". */
  finishLabel: string;
  /** Saves what there is. Runs after every step, and when people choose Save Draft. */
  onSaveDraft?: (values: WizardValues, step: string) => void | Promise<void>;
  /** When a draft was saved before, to say so from the start. */
  draftSavedAt?: Date | string | null;
  /** True once people have typed something that is not in a draft yet. */
  onDirtyChange?: (dirty: boolean) => void;
  /** Reads everything back before the end. Turn off only for harmless tasks. @default true */
  review?: boolean;
  /** Something to confirm under the review, such as a Checkbox. It is inside the form. */
  reviewFooter?: ReactNode;
  /** The title of the last page, where people read everything back. @default "Check Your Answers" */
  reviewTitle?: string;
  /** `side` puts the steps in a column beside the form, for five steps or more. @default "top" */
  stepsPosition?: "top" | "side";
  className?: string;
}

/** The answers in a form by name, read without checking them. */
function readForm(form: HTMLFormElement | null): WizardValues {
  if (!form) return {};
  const values: WizardValues = {};
  const data = new FormData(form);
  for (const key of new Set(data.keys())) {
    const all = data.getAll(key);
    values[key] = all.length > 1 ? all : all[0];
  }
  return values;
}

/**
 * A long task in steps. Each step checks itself before the next one opens, steps that do not
 * apply are left out, and at the end people read everything once and can change any part. What
 * they typed stays when they go back, and a draft can be saved after every step.
 */
export function Wizard({
  steps,
  label,
  defaultValues,
  defaultStep,
  onStepChange,
  onFinish,
  finishLabel,
  onSaveDraft,
  draftSavedAt = null,
  onDirtyChange,
  review = true,
  reviewFooter,
  reviewTitle = "Check Your Answers",
  stepsPosition = "top",
  className,
}: WizardProps): ReactElement {
  const formId = useId();
  const first = defaultStep ?? steps[0]?.id ?? REVIEW;
  const [current, setCurrent] = useState(first);
  const [done, setDone] = useState<readonly string[]>(() => {
    const at = steps.findIndex((step) => step.id === first);
    return steps.slice(0, at < 0 ? (first === REVIEW ? steps.length : 0) : at).map((s) => s.id);
  });
  const [seen, setSeen] = useState<readonly string[]>([...done, first]);
  const [answers, setAnswers] = useState<Record<string, WizardValues>>({});
  const [problem, setProblem] = useState<{ step: string; found: WizardProblem } | null>(null);
  const [busy, setBusy] = useState<"next" | "draft" | null>(null);
  const [saved, setSaved] = useState<Date | string | null>(draftSavedAt);
  const [draftFailed, setDraftFailed] = useState(false);
  const [returning, setReturning] = useState(first === REVIEW);
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const last = useRef(first);
  const dirty = useRef(false);
  const play = useStepMotion("x");

  const merge = (by: Record<string, WizardValues>): WizardValues => {
    const all: WizardValues = { ...defaultValues };
    for (const step of steps) Object.assign(all, by[step.id]);
    return all;
  };
  const values = merge(answers);
  const applying = (all: WizardValues) => steps.filter((step) => step.applies?.(all) ?? true);
  const shown = applying(values);
  const order = [...shown.map((step) => step.id), ...(review ? [REVIEW] : [])];
  const at = order.indexOf(current);
  const lastOne = at === order.length - 1;

  const markDirty = (next: boolean) => {
    if (dirty.current === next) return;
    dirty.current = next;
    onDirtyChange?.(next);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: only when another step opens
  useLayoutEffect(() => {
    if (last.current === current) return;
    const forward = order.indexOf(current) > order.indexOf(last.current);
    last.current = current;
    const top = root.current?.getBoundingClientRect().top ?? 0;
    // Only go up when the start of the new step is out of view.
    if (top < 0) root.current?.scrollIntoView({ block: "start", behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
    play(forward ? 1 : -1, body.current);
  }, [current]);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const go = (step: string) => {
    setProblem(null);
    setCurrent(step);
    setSeen((before) => (before.includes(step) ? before : [...before, step]));
    onStepChange?.(step);
  };

  const formOf = (step: string) =>
    document.getElementById(`${formId}-${step}`) as HTMLFormElement | null;

  /** The answers with what is on screen now, checked or not. */
  const withNow = () => {
    if (current === REVIEW) return answers;
    const next = { ...answers, [current]: { ...answers[current], ...readForm(formOf(current)) } };
    setAnswers(next);
    return next;
  };

  const saveDraft = async (all: WizardValues, step: string, asked: boolean) => {
    if (!onSaveDraft) return;
    if (asked) setBusy("draft");
    try {
      await onSaveDraft(all, step);
      if (!mounted.current) return;
      setSaved(new Date());
      setDraftFailed(false);
      markDirty(false);
    } catch {
      if (mounted.current) setDraftFailed(true);
    } finally {
      if (asked && mounted.current) setBusy(null);
    }
  };

  const goBack = () => {
    withNow();
    const before = order[at - 1];
    if (before) go(before);
  };

  const finish = async (all: WizardValues) => {
    setBusy("next");
    setProblem(null);
    let wrong: WizardProblem;
    try {
      wrong = (await onFinish(all)) || null;
    } catch (error) {
      wrong =
        error instanceof Error && error.message
          ? error.message
          : "This didn't go through. Try again in a moment.";
    }
    if (!mounted.current) return;
    setBusy(null);
    if (wrong) setProblem({ step: current, found: wrong });
    else markDirty(false);
  };

  /** Runs once the fields of a step have checked themselves. */
  const next = async (step: WizardStep | null, given: WizardValues, skip = false) => {
    if (busy) return;
    if (!step) return finish(merge(answers));
    const mine = skip ? {} : { ...readForm(formOf(step.id)), ...given };
    const by = { ...answers, [step.id]: mine };
    const all = merge(by);
    if (!skip && step.check) {
      setBusy("next");
      let found: WizardProblem;
      try {
        found = await step.check(all);
      } catch {
        found = "We couldn't check this step. Try again in a moment.";
      }
      if (!mounted.current) return;
      setBusy(null);
      const wrong = typeof found === "string" ? found : found && Object.keys(found).length > 0;
      setProblem(wrong ? { step: step.id, found } : null);
      if (wrong) return;
    }
    setAnswers(by);
    const finished = done.includes(step.id) ? done : [...done, step.id];
    setDone(finished);
    const ids = [...applying(all).map((each) => each.id), ...(review ? [REVIEW] : [])];
    const here = ids.indexOf(step.id);
    // After a change from the review, only steps that are new to people open again.
    const to = returning
      ? (ids.find((id, index) => index > here && !finished.includes(id)) ?? REVIEW)
      : ids[here + 1];
    if (!to) return finish(all);
    if (to === REVIEW) setReturning(true);
    go(to);
    void saveDraft(all, to, false);
  };

  const items = [
    ...shown.map((step) => ({
      id: step.id,
      label: step.label,
      optional: step.optional,
      error: problem?.step === step.id && step.id !== current,
      description: done.includes(step.id) ? step.chosen?.(values) : undefined,
    })),
    ...(review ? [{ id: REVIEW, label: "Review" }] : []),
  ];
  const side = stepsPosition === "side";
  const now = shown.find((step) => step.id === current);
  const jump = (id: string) => {
    withNow();
    go(id);
  };
  const trail = (vertical: boolean, extra?: string) => (
    <Steps
      steps={items}
      current={current}
      onStepSelect={busy ? undefined : jump}
      orientation={vertical ? "vertical" : "horizontal"}
      aria-label={label}
      className={extra}
    />
  );

  const title = (text: string, description?: ReactNode) => (
    <div className="flex flex-col gap-1">
      <h2
        ref={heading}
        tabIndex={-1}
        className="m-0 type-heading-03 text-wizard-title outline-none"
      >
        {text}
      </h2>
      {description && (
        <div className="max-w-[40rem] type-body-01 text-wizard-text">{description}</div>
      )}
    </div>
  );
  const message = (step: string) =>
    problem?.step === step &&
    typeof problem.found === "string" && (
      <SectionMessage tone="danger" title="This Step Needs Attention" headingLevel={3} live>
        {problem.found}
      </SectionMessage>
    );

  return (
    <div
      ref={root}
      // What people type and choose anywhere in it counts as unsaved work.
      onInput={() => markDirty(true)}
      onChange={() => markDirty(true)}
      className={cn("@container flex min-w-0 flex-1 scroll-mt-6 flex-col", className)}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-8",
          side && "@3xl:grid @3xl:grid-cols-[13rem_minmax(0,1fr)] @3xl:gap-12",
        )}
      >
        {side ? (
          <>
            {trail(false, "@3xl:hidden")}
            <div className="hidden @3xl:block">
              {trail(true, "sticky top-[calc(var(--vera-page-top,0px)+1.5rem)]")}
            </div>
          </>
        ) : (
          trail(false)
        )}
        <div ref={body} className="min-w-0 flex-1 pb-6">
          {steps.map((step) => {
            const here = step.id === current;
            if (!here && !seen.includes(step.id)) return null;
            const found = problem?.step === step.id ? problem.found : null;
            return (
              // Steps people have seen stay on the page, hidden, so nothing typed is ever lost.
              <div key={step.id} hidden={!here}>
                <Form
                  id={`${formId}-${step.id}`}
                  errors={found && typeof found === "object" ? found : undefined}
                  onFormSubmit={(given) => void next(step, given)}
                  className={cn(!step.wide && "max-w-[40rem]")}
                >
                  {here && title(step.label, step.description)}
                  {message(step.id)}
                  {typeof step.content === "function" ? step.content(values) : step.content}
                </Form>
              </div>
            );
          })}
          {current === REVIEW && (
            <Form id={`${formId}-${REVIEW}`} onFormSubmit={() => void next(null, {})}>
              {title(reviewTitle, "Read it once more. You can still change every part.")}
              {message(REVIEW)}
              <div className="flex flex-col">
                {shown.map((step) => (
                  <ReviewPart
                    key={step.id}
                    step={step}
                    values={values}
                    skipped={Boolean(step.optional && isBlank(answers[step.id]))}
                    onChange={() => jump(step.id)}
                  />
                ))}
              </div>
              {reviewFooter}
            </Form>
          )}
        </div>
      </div>
      <ActionBar
        label={label}
        start={
          at > 0 && (
            <Button
              variant="ghost"
              onClick={goBack}
              disabled={busy === "next"}
              startIcon={<Icon icon={ArrowLeft} />}
            >
              Back
            </Button>
          )
        }
        error={
          draftFailed ? "The draft couldn't be saved. Your answers are still here." : undefined
        }
        note={
          saved && (
            <>
              Draft saved <RelativeTime date={saved} format="relative" />
            </>
          )
        }
      >
        {now?.optional && !returning && (
          <Button variant="ghost" onClick={() => void next(now, {}, true)} disabled={busy !== null}>
            Skip This Step
          </Button>
        )}
        {onSaveDraft && (
          <Button
            variant="secondary"
            loading={busy === "draft"}
            onClick={() => void saveDraft(merge(withNow()), current, true)}
          >
            Save Draft
          </Button>
        )}
        <Button
          type="submit"
          form={`${formId}-${current}`}
          loading={busy === "next"}
          endIcon={!lastOne && !returning && <Icon icon={ArrowRight} />}
        >
          {lastOne ? finishLabel : returning ? "Back to Review" : "Continue"}
        </Button>
      </ActionBar>
    </div>
  );
}

const isBlank = (values: WizardValues | undefined) =>
  !values || Object.values(values).every((value) => value === "" || value === null);

function ReviewPart({
  step,
  values,
  skipped,
  onChange,
}: {
  step: WizardStep;
  values: WizardValues;
  skipped: boolean;
  onChange: () => void;
}): ReactElement {
  const summary = skipped ? null : step.summary?.(values);
  return (
    <section className="border-t border-wizard-divider py-4 first:border-t-0 first:pt-0">
      <div className="flex items-center gap-2">
        <h3 className="m-0 min-w-0 flex-1 type-heading-compact-02 text-wizard-review-title">
          {step.label}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={onChange}
          startIcon={<Icon icon={PencilSimple} />}
          aria-label={`Change ${step.label}`}
        >
          Change
        </Button>
      </div>
      <div className="mt-2">
        {skipped ? (
          <p className="m-0 type-body-compact-01 text-wizard-skipped">You skipped this step.</p>
        ) : isValidElement(summary) ? (
          summary
        ) : (
          summary && <KeyValueList items={summary as readonly KeyValueItem[]} columns={2} />
        )}
      </div>
    </section>
  );
}
