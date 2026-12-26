import { type ReactElement, type ReactNode, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { codeSnippetWords } from "./words";

export interface CodeSnippetProps {
  /** The text, exactly as it should be copied. */
  code: string;
  /** What it is, in Title Case: a file name or "Example Request". */
  title?: string;
  /** Shown in the corner: "JSON", "Shell". */
  language?: string;
  /** Shows a number before each line. @default false */
  lineNumbers?: boolean;
  /** Lines to point at, counted from 1. */
  highlightLines?: readonly number[];
  /** Folds long lines instead of scrolling sideways. @default false */
  wrap?: boolean;
  /** Shows this many lines first, with a button for the rest. */
  maxLines?: number;
  /** Adds a button that copies all of it. @default true */
  copyable?: boolean;
  /**
   * Colors the code. It gets one line at a time, so any highlighter fits, and apps that don't
   * need colors don't carry one.
   */
  highlight?: (line: string, index: number) => ReactNode;
  className?: string;
}

/** A block of code, a log or a file, ready to copy. For a word inside a sentence use Code. */
export function CodeSnippet({
  code,
  title,
  language,
  lineNumbers = false,
  highlightLines = [],
  wrap = false,
  maxLines,
  copyable = true,
  highlight,
  className,
}: CodeSnippetProps): ReactElement {
  const words = useWords("codeSnippet", codeSnippetWords);
  const id = useId();
  const scroller = useRef<HTMLPreElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolls, setScrolls] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n");
  const folded = maxLines !== undefined && lines.length > maxLines + 1;
  const shown = folded && !open ? lines.slice(0, maxLines) : lines;
  const header = Boolean(title || language);
  const single = lines.length === 1 && !header;

  // Something that scrolls must be reachable by keyboard.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const copy = copyable && (
    <CopyButton value={code} iconOnly size="sm" label={words.copy} className="shrink-0" />
  );
  return (
    <figure
      className={cn(
        "group/code relative min-w-0 overflow-hidden rounded-snippet border border-snippet-border bg-snippet-background",
        className,
      )}
    >
      {header && (
        <figcaption className="flex min-h-9 items-center gap-2 border-b border-snippet-border ps-4 pe-1">
          <span className="min-w-0 flex-1 truncate type-label-01 font-medium text-snippet-title">
            {title}
          </span>
          {language && <span className="type-helper-01 text-snippet-line-number">{language}</span>}
          {copy || <span className="w-2" />}
        </figcaption>
      )}
      <div className={cn(single && "flex items-center pe-1")}>
        <pre
          ref={scroller}
          id={id}
          {...(scrolls ? { tabIndex: 0, role: "group", "aria-label": title ?? words.code } : {})}
          className={cn(
            "min-w-0 flex-1 overflow-x-auto py-3 type-code-01 text-snippet-text compact:py-2",
            "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
            single && "py-2",
          )}
        >
          <code className="grid min-w-full w-max data-wrap:w-full" data-wrap={wrap || undefined}>
            {shown.map((line, at) => {
              const marked = highlightLines.includes(at + 1);
              return (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional
                  key={at}
                  data-marked={marked || undefined}
                  className={cn(
                    "relative flex px-4",
                    marked && "bg-snippet-line-highlight",
                    copyable && !header && !single && at === 0 && "pe-12",
                  )}
                >
                  {marked && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 start-0 w-[3px] bg-snippet-line-marker"
                    />
                  )}
                  {lineNumbers && (
                    <span
                      aria-hidden="true"
                      className="me-4 shrink-0 text-end text-snippet-line-number select-none"
                      style={{ minWidth: `${String(lines.length).length}ch` }}
                    >
                      {at + 1}
                    </span>
                  )}
                  <span
                    className={cn(
                      wrap
                        ? "min-w-0 break-words whitespace-pre-wrap [overflow-wrap:anywhere]"
                        : "whitespace-pre",
                    )}
                  >
                    {marked && <span className="sr-only">{words.markedLine} </span>}
                    {highlight ? highlight(line, at) : line}
                    {"\n"}
                  </span>
                </span>
              );
            })}
          </code>
        </pre>
        {single && copy}
      </div>
      {!header && !single && copy && <div className="absolute end-1 top-1.5">{copy}</div>}
      {folded && (
        <div className="border-t border-snippet-border p-1">
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
          >
            {open ? words.showLess : words.showAll(lines.length)}
          </Button>
        </div>
      )}
    </figure>
  );
}

export interface CodeProps {
  children: string;
  /** Adds a small Copy button, for IDs and keys people paste elsewhere. */
  copyable?: boolean;
  className?: string;
}

/** A piece of code, an ID or a key inside a sentence. */
export function Code({ children, copyable = false, className }: CodeProps): ReactElement {
  const words = useWords("codeSnippet", codeSnippetWords);
  const code = (
    <code
      className={cn(
        "rounded-tag bg-snippet-inline-background px-1 py-0.5 text-[0.9em] break-words text-snippet-inline-text",
        className,
      )}
    >
      {children}
    </code>
  );
  if (!copyable) return code;
  return (
    <span className="inline-flex items-center gap-0.5 align-middle">
      {code}
      <CopyButton value={children} iconOnly size="sm" label={words.copyThis(children)} />
    </span>
  );
}
