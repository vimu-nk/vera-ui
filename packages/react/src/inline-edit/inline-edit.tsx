import { CaretDown, Check, PencilSimple, WarningCircle, X } from "@phosphor-icons/react";
import {
  type FocusEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { PickerMenu, type PickerOption } from "../lib/picker-menu";
import { Spinner } from "../lib/spinner";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { inlineEditWords } from "./words";

export interface InlineEditorProps<T> {
  value: T;
  onValueChange: (value: T) => void;
  /** Saves at once. Give it a value when the state has not caught up yet. */
  save: (value?: T) => void;
  /** Leaves the value as it was. */
  cancel: () => void;
  /** For `aria-label`: the name of the value. */
  label: string;
  /** For `aria-describedby`, while there is a problem. */
  describedBy?: string;
  /** True while there is a problem, for `aria-invalid`. */
  invalid: boolean;
}

export interface InlineEditProps<T = string> {
  /** What the value is, in Title Case: "Job Title". Read out before it. */
  label: string;
  value: T;
  /**
   * Saves the new value. Return a sentence, or throw an error, when it did not work: the editor
   * opens again with what was typed.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: a function with no answer is fine here
  onSave: (value: T) => void | string | Promise<void | string>;
  /** Says what is wrong before saving: "Enter a job title." */
  validate?: (value: T) => string | null | undefined;
  /** How the value looks while it is not being edited. By default, the value as text. */
  display?: ReactNode | ((value: T) => ReactNode);
  /** Shown when there is no value yet, as an invitation: "Add a Job Title". */
  placeholder?: string;
  /** Several lines. Ctrl Enter saves, and Enter starts a new line. */
  multiline?: boolean;
  /** Choose from a short list. The choice saves at once. */
  options?: readonly PickerOption[];
  /** Your own editor, such as a Number Input or a Date Picker. Press Enter in it to save. */
  editor?: (props: InlineEditorProps<T>) => ReactElement;
  /** Only shows the value. */
  readOnly?: boolean;
  className?: string;
}

/** What people see of a value, on its line. */
const face = [
  "relative -mx-1.5 inline-flex max-w-[calc(100%+0.75rem)] items-center gap-1.5 rounded-inline-edit px-1.5 py-0.5 text-start text-inherit [font:inherit] [letter-spacing:inherit]",
  "min-h-7",
].join(" ");

/**
 * A value people change right where they read it. Click it, type, and press Enter to save or
 * Escape to leave it as it was. It takes the look of the text around it, so a title stays a
 * title. If saving fails, what was typed is still there to try again.
 */
export function InlineEdit<T = string>({
  label,
  value,
  onSave,
  validate,
  display,
  placeholder,
  multiline = false,
  options,
  editor,
  readOnly = false,
  className,
}: InlineEditProps<T>): ReactElement {
  const words = useWords("inlineEdit", inlineEditWords);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<T>(value);
  const [saving, setSaving] = useState<{ value: T } | null>(null);
  const [saved, setSaved] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const back = useRef(false);
  const alive = useRef(true);
  const problemId = useId();

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 1800);
    return () => clearTimeout(timer);
  }, [saved]);

  useLayoutEffect(() => {
    if (editing) {
      const el =
        field.current ??
        root.current?.querySelector<HTMLElement>("input:not([type=hidden]), textarea, button");
      el?.focus({ preventScroll: true });
      if (el instanceof HTMLInputElement) el.select();
      if (el instanceof HTMLTextAreaElement) el.setSelectionRange(el.value.length, el.value.length);
    } else if (back.current) {
      back.current = false;
      button.current?.focus({ preventScroll: true });
    }
  }, [editing]);

  const open = () => {
    setDraft(value);
    setProblem(null);
    setSaved(false);
    setEditing(true);
  };
  const close = (refocus: boolean) => {
    back.current = refocus;
    setEditing(false);
    setProblem(null);
  };
  const save = async (given: T, refocus: boolean) => {
    const next = (typeof given === "string" ? given.trim() : given) as T;
    if (Object.is(next, value)) return close(refocus);
    const wrong = validate?.(next);
    if (wrong) {
      setProblem(wrong);
      return;
    }
    setDraft(next);
    close(refocus);
    let failed: string | null = null;
    try {
      const answer = onSave(next);
      if (answer instanceof Promise) setSaving({ value: next });
      failed = (await answer) || null;
    } catch (error) {
      failed = error instanceof Error && error.message ? error.message : words.failed;
    }
    if (!alive.current) return;
    setSaving(null);
    if (failed) {
      setProblem(failed);
      if (!options) setEditing(true);
      else announce(`${label}: ${failed}`, "assertive");
    } else {
      setSaved(true);
      announce(words.saved(label));
    }
  };

  const shownValue = saving ? saving.value : value;
  const empty = shownValue === null || shownValue === undefined || shownValue === "";
  const content = empty ? (
    <span className="text-inline-edit-empty">{placeholder ?? words.add(label)}</span>
  ) : typeof display === "function" ? (
    display(shownValue)
  ) : (
    (display ?? String(shownValue))
  );

  if (readOnly)
    return (
      <span className={className}>
        {empty ? <span className="text-inline-edit-empty">{words.notSet}</span> : content}
      </span>
    );

  const after = saving ? (
    <>
      <Spinner className="size-icon-sm shrink-0 text-inline-edit-icon" />
      <span className="sr-only"> {words.saving}</span>
    </>
  ) : saved ? (
    <Icon
      icon={Check}
      size="sm"
      weight="bold"
      className="shrink-0 animate-pop text-inline-edit-saved reduced-motion:animate-none"
    />
  ) : (
    <Icon
      icon={options ? CaretDown : PencilSimple}
      size={options ? 12 : "sm"}
      weight={options ? "bold" : "regular"}
      className={cn(
        "shrink-0 text-inline-edit-icon transition-opacity duration-fast-02",
        !options &&
          "opacity-0 group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100 pointer-coarse:opacity-100",
      )}
    />
  );
  const view = (
    <button
      ref={button}
      type="button"
      disabled={Boolean(saving)}
      onClick={options ? undefined : open}
      className={cn(
        face,
        "group/edit cursor-pointer outline-none transition-colors duration-fast-02 hover:bg-inline-edit-background-hover",
        "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus disabled:cursor-default",
        saved && "animate-flash reduced-motion:animate-none",
        className,
      )}
    >
      <span className="sr-only">{words.edit(label)} </span>
      <span
        className={cn(
          "min-w-0 decoration-inline-edit-line decoration-dotted decoration-1 underline-offset-[0.3em] group-hover/edit:underline group-focus-visible/edit:underline pointer-coarse:underline",
          multiline ? "whitespace-pre-line [overflow-wrap:anywhere]" : "truncate",
        )}
      >
        {content}
      </span>
      {after}
    </button>
  );
  if (options)
    return (
      <span className="inline-flex max-w-full flex-col items-start">
        <PickerMenu
          label={label}
          options={options}
          value={String(shownValue ?? "")}
          onValueChange={(next) => void save(next as T, false)}
          trigger={view}
        />
        {problem && (
          <span className="mt-0.5 flex items-start gap-1 type-helper-01 text-inline-edit-error">
            <Icon icon={WarningCircle} size="sm" weight="fill" className="h-lh shrink-0" />
            {problem}
          </span>
        )}
      </span>
    );
  if (!editing) return view;

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      // Only this value goes back, not the dialog around it.
      event.stopPropagation();
      event.preventDefault();
      close(true);
    } else if (event.key === "Enter" && event.target instanceof HTMLElement) {
      if (event.target.closest("button")) return;
      if (event.target instanceof HTMLTextAreaElement && !event.ctrlKey && !event.metaKey) return;
      // A form around it is not sent.
      event.preventDefault();
      event.stopPropagation();
      void save(draft, true);
    }
  };
  const onBlur = (event: FocusEvent) => {
    const to = event.relatedTarget as HTMLElement | null;
    if (root.current?.contains(to) || to?.closest("[role=dialog],[role=listbox],[role=menu]"))
      return;
    // The window lost focus, not the field.
    if (!document.hasFocus()) return;
    // A calendar or a list of this editor is still open.
    if (editor && !to) return;
    void save(draft, false);
  };
  const text = typeof draft === "string" ? draft : String(draft ?? "");
  const own = {
    ref: field,
    value: text,
    "aria-label": label,
    "aria-invalid": problem ? true : undefined,
    "aria-describedby": problem ? problemId : undefined,
    placeholder,
    onChange: (event: { currentTarget: { value: string } }) => {
      setDraft(event.currentTarget.value as T);
      setProblem(null);
    },
    className: cn(
      "col-start-1 row-start-1 size-full min-w-0 resize-none overflow-hidden bg-transparent text-inherit outline-none [font:inherit] [letter-spacing:inherit]",
      "placeholder:text-inline-edit-empty",
    ),
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the keys belong to the field inside it
    <span
      ref={root}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      className={cn("relative inline-block max-w-full align-top", multiline && "w-full")}
    >
      {editor ? (
        editor({
          value: draft,
          onValueChange: (next) => {
            setDraft(next);
            setProblem(null);
          },
          save: (next) => void save(next === undefined ? draft : next, true),
          cancel: () => close(true),
          label,
          describedBy: problem ? problemId : undefined,
          invalid: Boolean(problem),
        })
      ) : (
        <span
          className={cn(
            face,
            "grid bg-inline-edit-editor-background outline-2 -outline-offset-1 outline-focus",
            problem && "outline-inline-edit-error",
            multiline ? "w-[calc(100%+0.75rem)]" : "min-w-40",
            className,
          )}
        >
          {/* A copy of the text gives the field its size, so it is as big as what is in it. */}
          <span
            aria-hidden="true"
            className={cn(
              "invisible col-start-1 row-start-1 min-w-0 pe-2",
              multiline
                ? "whitespace-pre-wrap [overflow-wrap:anywhere]"
                : "overflow-hidden whitespace-pre",
            )}
          >
            {text || placeholder || " "}
            {multiline && " "}
          </span>
          {multiline ? <textarea {...own} /> : <input type="text" autoComplete="off" {...own} />}
        </span>
      )}
      <span
        className={cn(
          "absolute end-0 top-full z-(--vera-z-raised) mt-1 flex w-max max-w-72 items-center gap-1 rounded-inline-edit border border-popover-border bg-popover-background p-0.5 shadow-overlay",
          "animate-enter reduced-motion:animate-none",
        )}
      >
        {problem && (
          <span
            id={problemId}
            role="alert"
            className="flex items-start gap-1.5 px-1.5 py-1 type-helper-01 font-normal text-inline-edit-error"
          >
            <Icon icon={WarningCircle} size="sm" weight="fill" className="h-lh shrink-0" />
            {problem}
          </span>
        )}
        <IconButton
          icon={Check}
          label={words.save(label)}
          tooltip={multiline ? words.saveHintMultiline : words.saveHint}
          size="sm"
          onClick={() => void save(draft, true)}
        />
        <IconButton
          icon={X}
          label={words.cancel(label)}
          tooltip={words.cancelHint}
          size="sm"
          onClick={() => close(true)}
        />
      </span>
    </span>
  );
}
