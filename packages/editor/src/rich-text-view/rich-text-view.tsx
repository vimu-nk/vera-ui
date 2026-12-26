import { Check, WarningCircle } from "@phosphor-icons/react";
import { Icon, Prose } from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import { createElement, Fragment, type ReactElement, type ReactNode } from "react";
import {
  isEmptyText,
  type Mention,
  mentionOf,
  type RichMark,
  type RichNode,
  type RichText,
  safeLink,
  safePicture,
} from "../lib/rich-text";
import type { TemplateValues } from "../lib/template";
import { MentionChip } from "../mention/mention-chip";
import { richTextWords } from "../words";

export interface RichTextViewProps {
  /** The text as it was saved. */
  value: RichText | null | undefined;
  /** `sm` suits comments, side panels and cards. @default "md" */
  size?: "md" | "sm";
  /** Keeps lines short enough to read well. @default true */
  readable?: boolean;
  /** The level of the largest heading in the text, so it fits under yours. @default 2 */
  headingLevel?: 2 | 3 | 4;
  /** What people see when they point at a name: a small card about the person or the record. */
  mentionDetails?: (mention: Mention) => ReactNode;
  /** The `id` of the reader. Their own name stands out. */
  me?: string;
  /** Fills in the blanks of a template, and marks the ones without a value. */
  values?: TemplateValues;
  /** Shown when the text is empty. */
  empty?: ReactNode;
  className?: string;
}

const MARKS: Record<string, string> = {
  bold: "strong",
  italic: "em",
  underline: "u",
  strike: "s",
  code: "code",
};

function wrap(inside: ReactNode, mark: RichMark, words: typeof richTextWords): ReactNode {
  if (mark.type === "link") {
    const href = safeLink(mark.attrs?.href);
    if (!href) return inside;
    const away = /^https?:/i.test(href);
    return (
      <a href={href} {...(away && { target: "_blank", rel: "noopener noreferrer" })}>
        {inside}
        {away && <span className="sr-only"> {words.opensNewTab}</span>}
      </a>
    );
  }
  const tag = MARKS[mark.type];
  return tag ? createElement(tag, null, inside) : inside;
}

/** How a filled blank and an empty one look, shared with the editor's preview. */
export function FilledField({ label, value }: { label: string; value?: string }): ReactElement {
  const words = useWords("richText", richTextWords);
  if (value)
    return (
      <span className="border-b border-dotted border-border-strong-01 text-text-primary">
        {value}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-[4px] border border-dashed border-support-danger-icon px-[0.35em] align-baseline text-[0.9em] leading-snug font-medium text-text-error">
      <Icon icon={WarningCircle} size={12} weight="fill" />
      {label}
      <span className="sr-only"> {words.noValue}</span>
    </span>
  );
}

/**
 * Shows a text that was written in the Rich Text Editor. It draws the saved data itself, so a page
 * of comments never loads the editor, and links and pictures are checked before they are shown.
 */
export function RichTextView({
  value,
  size = "md",
  readable = true,
  headingLevel = 2,
  mentionDetails,
  me,
  values,
  empty = null,
  className,
}: RichTextViewProps): ReactElement | null {
  const words = useWords("richText", richTextWords);
  if (!value || isEmptyText(value)) return empty ? <div className={className}>{empty}</div> : null;

  const all = (nodes: RichNode[] | undefined): ReactNode =>
    // biome-ignore lint/suspicious/noArrayIndexKey: a saved text does not move
    nodes?.map((node, index) => <Fragment key={index}>{draw(node)}</Fragment>);

  const plain = (node: RichNode): ReactNode => {
    const { attrs = {} } = node;
    const inside = () => all(node.content);
    switch (node.type) {
      case "text":
        return node.text;
      case "paragraph":
        // An empty line that somebody left on purpose keeps its height.
        return <p>{node.content?.length ? inside() : <br />}</p>;
      case "heading": {
        const level = Math.min(6, Number(attrs.level ?? 2) - 2 + headingLevel);
        return createElement(`h${level}`, null, inside());
      }
      case "hardBreak":
        return <br />;
      case "bulletList":
        return <ul>{inside()}</ul>;
      case "orderedList":
        return <ol start={Number(attrs.start ?? 1)}>{inside()}</ol>;
      case "listItem":
        return <li>{inside()}</li>;
      case "taskList":
        return <ul data-type="taskList">{inside()}</ul>;
      case "taskItem": {
        const done = Boolean(attrs.checked);
        return (
          <li data-checked={done}>
            <span className="vera-rich-tick" aria-hidden="true">
              {done && <Icon icon={Check} size={12} weight="bold" />}
            </span>
            <div>
              <span className="sr-only">{done ? words.done : words.toDo} </span>
              {inside()}
            </div>
          </li>
        );
      }
      case "blockquote":
        return <blockquote>{inside()}</blockquote>;
      case "codeBlock":
        return (
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a wide block scrolls with the keys
          <pre tabIndex={0}>
            <code>{inside()}</code>
          </pre>
        );
      case "horizontalRule":
        return <hr />;
      case "image": {
        const src = safePicture(attrs.src);
        if (!src) return null;
        return (
          <img
            src={src}
            alt={String(attrs.alt ?? "")}
            data-size={String(attrs.size ?? "full")}
            loading="lazy"
            decoding="async"
          />
        );
      }
      case "table":
        return (
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a wide table scrolls with the keys
          <section className="tableWrapper" tabIndex={0} aria-label={words.table}>
            <table>
              <tbody>{inside()}</tbody>
            </table>
          </section>
        );
      case "tableRow":
        return <tr>{inside()}</tr>;
      case "tableCell":
      case "tableHeader": {
        const span = {
          colSpan: Number(attrs.colspan ?? 1),
          rowSpan: Number(attrs.rowspan ?? 1),
        };
        return node.type === "tableCell" ? (
          <td {...span}>{inside()}</td>
        ) : (
          <th {...span}>{inside()}</th>
        );
      }
      case "mention": {
        const mention = mentionOf(node);
        const href = safeLink(mention.href) ?? undefined;
        return (
          <MentionChip
            mention={{ ...mention, href }}
            details={mentionDetails?.(mention)}
            mine={me !== undefined && me === mention.id}
          />
        );
      }
      case "templateField": {
        const label = String(attrs.label ?? "");
        return values ? (
          <FilledField label={label} value={values[String(attrs.id)]?.trim()} />
        ) : (
          <span className="vera-rich-field">{label}</span>
        );
      }
      default:
        // Something from a newer editor: its words still show.
        return inside();
    }
  };
  const draw = (node: RichNode): ReactNode =>
    (node.marks ?? []).reduce<ReactNode>((inside, mark) => wrap(inside, mark, words), plain(node));

  return (
    <Prose size={size} readable={readable} className={cn("vera-rich", className)}>
      {all(value.content)}
    </Prose>
  );
}
