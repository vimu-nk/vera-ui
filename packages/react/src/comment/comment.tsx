import {
  ArrowBendUpLeft,
  ArrowClockwise,
  PaperPlaneRight,
  PencilSimple,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  Fragment,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { Avatar, type AvatarImage } from "../avatar/avatar";
import { Button } from "../button/button";
import { ConfirmPopover } from "../confirm-popover/confirm-popover";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { Spinner } from "../lib/spinner";
import type { DateValue } from "../lib/time";
import { useWords } from "../lib/use-words";
import { Link } from "../link/link";
import { announce } from "../live-announcer/live-announcer";
import { RelativeTime } from "../relative-time/relative-time";
import { TextArea } from "../text-area/text-area";
import { commentWords } from "./words";

export interface CommentAuthor {
  name: string;
  image?: AvatarImage;
}

export interface CommentData {
  id: string;
  /** Who wrote it. */
  author: CommentAuthor;
  /** When they wrote it. */
  date: DateValue;
  /** Plain text. Line breaks stay, and web addresses become links. */
  text: string;
  /** Shown in place of `text`, for example a Rich Text View from the editor package. */
  content?: ReactNode;
  /** Shows "Edited" beside the time. */
  edited?: boolean;
  /** Your app is still sending it, or it did not arrive. */
  status?: "sending" | "failed";
  /** This person may edit and delete it. */
  mine?: boolean;
  /** Answers, one level deep. */
  replies?: readonly CommentData[];
}

/** Turns web addresses in plain text into links. */
function withLinks(text: string): ReactNode {
  return text.split(/(https?:\/\/[^\s]+[^\s.,;:!?)\]])/g).map((part, index) =>
    index % 2 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: pieces of one text never move
      <Link key={index} href={part} external className="break-all">
        {part.replace(/^https?:\/\//, "")}
      </Link>
    ) : (
      // biome-ignore lint/suspicious/noArrayIndexKey: pieces of one text never move
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

/** What a box of your own needs to know to write or change a comment. */
export interface ComposerRequest {
  /** What it is for. */
  kind: "new" | "reply" | "edit";
  /** The comment that is answered or changed. */
  comment?: CommentData;
  /** Names the box: "Reply to Diana Weatherby". */
  label: string;
  /** Closes the box. Call it when people cancel, and once a reply or a change is saved. */
  close: () => void;
}

export interface CommentComposerProps {
  /** Who is writing, for the avatar. */
  author?: CommentAuthor;
  /**
   * Sends the text. Return a promise to show that it is sending. If it fails, the text stays so
   * nothing is lost.
   */
  onSubmit: (text: string) => unknown;
  /** Adds Cancel, for replies and edits. */
  onCancel?: () => void;
  /** Names the box for screen readers. @default "Comment" */
  label?: string;
  /** @default "Write a comment" */
  placeholder?: string;
  /** @default "Comment" */
  submitLabel?: string;
  defaultValue?: string;
  /** Puts the cursor in the box right away. */
  autoFocus?: boolean;
  className?: string;
}

/** Where people write. Ctrl and Enter sends, Escape cancels when there is nothing to lose. */
export function CommentComposer({
  author,
  onSubmit,
  onCancel,
  label: givenLabel,
  placeholder: givenPlaceholder,
  submitLabel: givenSubmit,
  defaultValue = "",
  autoFocus = false,
  className,
}: CommentComposerProps): ReactElement {
  const words = useWords("comment", commentWords);
  const label = givenLabel ?? words.comment;
  const placeholder = givenPlaceholder ?? words.placeholder;
  const submitLabel = givenSubmit ?? words.submit;
  const [text, setText] = useState(defaultValue);
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const errorId = useId();
  const ready = text.trim().length > 0 && state !== "sending";

  const send = async () => {
    if (!ready) return;
    try {
      const result = onSubmit(text.trim());
      if (result instanceof Promise) {
        setState("sending");
        await result;
      }
      setText(defaultValue && onCancel ? text : "");
      setState("idle");
    } catch {
      setState("failed");
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      send();
    } else if (event.key === "Escape" && onCancel && text.trim() === defaultValue.trim()) {
      event.stopPropagation();
      onCancel();
    }
  };

  return (
    <div className={cn("group/composer flex min-w-0 gap-3", className)}>
      {author && <Avatar name={author.name} image={author.image} size="lg" decorative />}
      <div className="min-w-0 flex-1">
        <TextArea
          aria-label={label}
          aria-describedby={state === "failed" ? errorId : undefined}
          placeholder={placeholder}
          rows={1}
          value={text}
          onValueChange={setText}
          onKeyDown={onKeyDown}
          readOnly={state === "sending"}
          autoFocus={autoFocus}
        />
        {state === "failed" && (
          <p
            id={errorId}
            role="alert"
            className="mt-1.5 flex items-center gap-1 type-helper-01 text-comment-error"
          >
            <Icon icon={WarningCircle} size={14} weight="fill" />
            {words.failed}
          </p>
        )}
        <div
          className={cn(
            "mt-2 flex items-center gap-2",
            !text && !onCancel && "hidden group-focus-within/composer:flex",
          )}
        >
          <Button
            size="sm"
            disabled={!ready && state !== "sending"}
            loading={state === "sending"}
            startIcon={<Icon icon={PaperPlaneRight} />}
            onClick={send}
          >
            {submitLabel}
          </Button>
          {onCancel && (
            <Button size="sm" variant="ghost" onClick={onCancel}>
              {words.cancel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export interface CommentProps {
  comment: CommentData;
  onReply?: () => void;
  /** Saves new text. Return a promise to show that it is saving. */
  onEdit?: (text: string) => unknown;
  onDelete?: () => unknown;
  /** Sends a failed comment again. */
  onRetry?: () => void;
  /** Marks the one people came to see, for example from a notification. */
  highlighted?: boolean;
  size?: "md" | "sm";
  /** Your own box for Edit, such as a Message Box from the editor package. */
  composer?: (request: ComposerRequest) => ReactNode;
  className?: string;
}

/** One message from a person, with Reply, Edit and Delete. */
export function Comment({
  comment,
  onReply,
  onEdit,
  onDelete,
  onRetry,
  highlighted = false,
  size = "md",
  composer,
  className,
}: CommentProps): ReactElement {
  const words = useWords("comment", commentWords);
  const [editing, setEditing] = useState(false);
  const { author, status } = comment;
  const settled = status === undefined;
  return (
    <article
      aria-label={words.by(author.name)}
      data-status={status}
      className={cn(
        "flex min-w-0 gap-3 rounded-comment",
        highlighted && "-mx-2 -my-1 bg-comment-background-highlight px-2 py-1",
        className,
      )}
    >
      <Avatar
        name={author.name}
        image={author.image}
        size={size === "sm" ? "md" : "lg"}
        decorative
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="type-body-compact-01 font-semibold text-comment-author">
            {author.name}
          </span>
          <span className="type-helper-01 text-comment-time">
            {status === "sending" ? (
              <span className="inline-flex items-center gap-1">
                <Spinner className="size-3" /> {words.sending}
              </span>
            ) : (
              <>
                <RelativeTime date={comment.date} />
                {comment.edited && ` · ${words.edited}`}
              </>
            )}
          </span>
        </div>
        {editing && composer ? (
          <div className="mt-1.5">
            {composer({
              kind: "edit",
              comment,
              label: words.edit,
              close: () => setEditing(false),
            })}
          </div>
        ) : editing ? (
          <CommentComposer
            className="mt-1.5"
            label={words.edit}
            submitLabel={words.save}
            defaultValue={comment.text}
            autoFocus
            onCancel={() => setEditing(false)}
            onSubmit={async (text) => {
              await onEdit?.(text);
              setEditing(false);
              announce(words.saved);
            }}
          />
        ) : comment.content ? (
          <div className="mt-0.5 min-w-0 type-body-01 text-comment-text">{comment.content}</div>
        ) : (
          <p className="mt-0.5 type-body-01 break-words whitespace-pre-line text-comment-text">
            {withLinks(comment.text)}
          </p>
        )}
        {status === "failed" && (
          <p className="mt-1 flex flex-wrap items-center gap-x-2 type-helper-01 text-comment-error">
            <span className="flex items-center gap-1">
              <Icon icon={WarningCircle} size={14} weight="fill" /> {words.notSent}
            </span>
            {onRetry && (
              <Button
                variant="ghost"
                size="sm"
                startIcon={<Icon icon={ArrowClockwise} />}
                onClick={onRetry}
              >
                {words.tryAgain}
              </Button>
            )}
          </p>
        )}
        {settled && !editing && (onReply || (comment.mine && (onEdit || composer || onDelete))) && (
          <div className="-ms-2 mt-0.5 flex items-center gap-0.5">
            {onReply && (
              <Button
                variant="ghost"
                size="sm"
                className="font-normal text-text-secondary"
                startIcon={<Icon icon={ArrowBendUpLeft} />}
                onClick={onReply}
                aria-label={words.replyTo(author.name)}
              >
                {words.reply}
              </Button>
            )}
            {comment.mine && (onEdit || composer) && (
              <IconButton
                icon={PencilSimple}
                label={words.edit}
                size="sm"
                onClick={() => setEditing(true)}
              />
            )}
            {comment.mine && onDelete && (
              <ConfirmPopover
                title={words.deleteTitle}
                confirmLabel={words.deleteConfirm}
                onConfirm={onDelete}
              >
                <IconButton icon={Trash} label={words.delete} size="sm" />
              </ConfirmPopover>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export interface CommentThreadProps {
  /** Oldest first, as people read a conversation. */
  comments: readonly CommentData[];
  /** Names it for screen readers: "Comments on Invoice 2087". */
  label: string;
  /** Who is signed in. Leave out for people who can only read. */
  me?: CommentAuthor;
  /** Adds a comment, or a reply when `parentId` is given. */
  onAdd?: (text: string, parentId?: string) => unknown;
  /** Saves a changed comment. Return a promise to show that it is saving. */
  onEdit?: (id: string, text: string) => unknown;
  /** Deletes a comment, after a short question. */
  onDelete?: (id: string) => unknown;
  /** Sends one again that didn't arrive. */
  onRetry?: (id: string) => void;
  /** The `id` of the one people came to see. */
  highlighted?: string;
  /**
   * Your own box to write in, such as a Message Box from the editor package. Your app then saves
   * what is written, and calls `close` when it is done.
   */
  composer?: (request: ComposerRequest) => ReactNode;
  className?: string;
}

/** The line from the first picture turns to the picture of a reply, and goes on to the next one. */
function Bend({ last }: { last: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -start-[29px] top-0 -bottom-4 w-[22px]"
    >
      <span className="absolute inset-x-0 top-0 h-[13px] rounded-es-overlay border-comment-line border-s-2 border-b-2" />
      {!last && <span className="absolute inset-y-0 start-0 w-0.5 bg-comment-line" />}
    </span>
  );
}

/**
 * A conversation about a record: comments, one level of replies and a place to write. Replies
 * stay one level deep, so nothing gets squeezed on a phone.
 */
export function CommentThread({
  comments,
  label,
  me,
  onAdd,
  onEdit,
  onDelete,
  onRetry,
  highlighted,
  composer,
  className,
}: CommentThreadProps): ReactElement {
  const words = useWords("comment", commentWords);
  const [replying, setReplying] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);
  const render = (comment: CommentData, parent: string, size: "md" | "sm") => (
    <Comment
      comment={comment}
      size={size}
      composer={composer}
      highlighted={comment.id === highlighted}
      onReply={me && (onAdd || composer) ? () => setReplying(parent) : undefined}
      onEdit={onEdit ? (text) => onEdit(comment.id, text) : undefined}
      onDelete={
        onDelete
          ? async () => {
              await onDelete(comment.id);
              announce(words.deleted);
              // Focus was on something that is gone now.
              root.current?.focus();
            }
          : undefined
      }
      onRetry={onRetry ? () => onRetry(comment.id) : undefined}
    />
  );
  return (
    <section
      ref={root}
      aria-label={label}
      tabIndex={-1}
      className={cn("min-w-0 outline-none", className)}
    >
      {comments.length > 0 && (
        <ol className="mb-5 flex flex-col gap-5 compact:gap-4">
          {comments.map((comment) => (
            <li key={comment.id} className="animate-enter reduced-motion:animate-none">
              <div className="relative">
                {render(comment, comment.id, "md")}
                {(Boolean(comment.replies?.length) || replying === comment.id) && (
                  // From under the picture to the replies, which bend it to their own.
                  <span
                    aria-hidden="true"
                    className="absolute start-[15px] top-[38px] -bottom-3 w-0.5 bg-comment-line"
                  />
                )}
              </div>
              {(Boolean(comment.replies?.length) || replying === comment.id) && (
                <ol className="mt-3 flex flex-col gap-4 ps-11">
                  {comment.replies?.map((reply, index) => (
                    <li
                      key={reply.id}
                      className="relative animate-enter reduced-motion:animate-none"
                    >
                      <Bend
                        last={index + 1 === comment.replies?.length && replying !== comment.id}
                      />
                      {render(reply, comment.id, "sm")}
                    </li>
                  ))}
                  {replying === comment.id && (
                    <li className="relative">
                      <Bend last />
                      {composer ? (
                        composer({
                          kind: "reply",
                          comment,
                          label: words.replyTo(comment.author.name),
                          close: () => setReplying(null),
                        })
                      ) : (
                        <CommentComposer
                          label={words.replyTo(comment.author.name)}
                          placeholder={words.replyPlaceholder}
                          submitLabel={words.reply}
                          autoFocus
                          onCancel={() => setReplying(null)}
                          onSubmit={async (text) => {
                            await onAdd?.(text, comment.id);
                            setReplying(null);
                          }}
                        />
                      )}
                    </li>
                  )}
                </ol>
              )}
            </li>
          ))}
        </ol>
      )}
      {me &&
        (composer
          ? composer({ kind: "new", label: words.comment, close: () => {} })
          : onAdd && <CommentComposer author={me} onSubmit={(text) => onAdd(text)} />)}
    </section>
  );
}
