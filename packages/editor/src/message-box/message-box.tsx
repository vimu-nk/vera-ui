import {
  At,
  Hash,
  LockSimple,
  Paperclip,
  PaperPlaneRight,
  TextAa,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { EditorContent } from "@tiptap/react";
import {
  announce,
  Button,
  formatBytes,
  Icon,
  IconButton,
  ToggleButton,
  Toolbar,
  Tooltip,
  TruncatedText,
} from "@vera-ui/react";
import { cn, iconFor, isImage, readStored, useWords, writeStored } from "@vera-ui/react/kit";
import {
  type ReactElement,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import type { RichTool } from "../lib/extensions";
import {
  fromPlainText,
  isEmptyText,
  type Mention,
  mentionsIn,
  type RichText,
  toPlainText,
} from "../lib/rich-text";
import type { MentionSource } from "../lib/sources";
import { intoText, useLive } from "../lib/use-live";
import { savedText, useRichEditor } from "../lib/use-rich-editor";
import { CharactersLeft, useOver } from "../rich-text-editor/rich-text-editor";
import { Strip } from "../rich-text-editor/strips";
import { SuggestList } from "../rich-text-editor/suggest-list";
import { useTools } from "../rich-text-editor/tools";
import { messageBoxWords, richTextEditorWords } from "../words";

export interface RichMessage {
  /** To store, and to show with a Rich Text View. */
  text: RichText;
  /** The words alone, for notifications and search. */
  plain: string;
  /** Who and what is mentioned, once each. */
  mentions: Mention[];
  /** What people added, ready to send. */
  files: File[];
}

export interface MessageBoxHandle {
  /** Puts a text in, such as a filled-in template. It goes where the cursor is. */
  insert: (text: RichText | string) => void;
  /** Puts the cursor in the box. */
  focus: () => void;
}

const TOOLS: readonly RichTool[] = ["bold", "italic", "strike", "code", "link", "lists", "quote"];

export interface MessageBoxProps {
  /**
   * Sends the message. Return a promise to show that it is sending. If it fails, everything
   * stays, so nothing is lost.
   */
  onSend: (message: RichMessage) => unknown;
  /** Names the box: "Message", "Reply to Diana Weatherby". @default "Message" */
  label?: string;
  /** @default "Write a message" */
  placeholder?: string;
  /** @default "Send" */
  submitLabel?: string;
  defaultValue?: RichText | null;
  /** People and records that can be named in the message. */
  mentions?: readonly MentionSource[];
  /** What people can do with the text. By default bold, italic, strike, code, links, lists and quotes. */
  tools?: readonly RichTool[];
  /** Lets people add files. Also takes dropped and pasted ones. @default false */
  files?: boolean;
  /** The kinds of files, as in a file input: "image/*,.pdf". */
  accept?: string;
  /** The largest file, in bytes. */
  maxFileSize?: number;
  /** A soft limit. Shows how many characters are left. */
  maxCount?: number;
  /**
   * Keeps what people have written on this device until it is sent, under this name. Use one
   * for each conversation: "case-2087". Files are not kept.
   */
  draftKey?: string;
  /** Enter sends, and Shift with Enter starts a new line, as in a chat. @default false */
  sendOnEnter?: boolean;
  /** `note` has a bar with a lock that says that only your own team sees it. @default "default" */
  tone?: "default" | "note";
  /** At the end of the bottom row, before Send. */
  end?: ReactNode;
  /** Adds Cancel, for replies and changes. */
  onCancel?: () => void;
  /** Puts the cursor in it when it appears. */
  autoFocus?: boolean;
  disabled?: boolean;
  ref?: Ref<MessageBoxHandle>;
  className?: string;
}

const keyOf = (name: string) => `vera-draft:${name}`;

const readDraft = (name: string | undefined): RichText | null => {
  const kept = name && readStored<RichText>(keyOf(name));
  return kept && kept.type === "doc" && !isEmptyText(kept) ? kept : null;
};
const keepDraft = (name: string | undefined, text: RichText | null) => {
  if (name) writeStored(keyOf(name), text && !isEmptyText(text) ? text : null);
};

const takes = (accept: string | undefined, file: File) =>
  !accept ||
  accept.split(",").some((each) => {
    const kind = each.trim().toLowerCase();
    if (kind.startsWith(".")) return file.name.toLowerCase().endsWith(kind);
    return kind.endsWith("/*") ? file.type.startsWith(kind.slice(0, -1)) : file.type === kind;
  });

/**
 * Where people write a comment or a message. It is one quiet line until they need more: the
 * formatting tools fold out, files sit under the text, and a message that did not go out stays.
 */
export function MessageBox({
  onSend,
  label,
  placeholder,
  submitLabel,
  defaultValue,
  mentions,
  tools = TOOLS,
  files: withFiles = false,
  accept,
  maxFileSize,
  maxCount,
  draftKey,
  sendOnEnter = false,
  tone = "default",
  end,
  onCancel,
  autoFocus,
  disabled = false,
  ref,
  className,
}: MessageBoxProps): ReactElement {
  const words = useWords("messageBox", messageBoxWords);
  const shared = useWords("richTextEditor", richTextEditorWords);
  const [start] = useState(() => readDraft(draftKey) ?? defaultValue ?? null);
  const [draft, setDraft] = useState<"none" | "kept">(() =>
    readDraft(draftKey) ? "kept" : "none",
  );
  const [format, setFormat] = useState(false);
  const [linking, setLinking] = useState(false);
  const [files, setFiles] = useState<{ id: number; file: File }[]>([]);
  const [refused, setRefused] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const picker = useRef<HTMLInputElement>(null);
  const count = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sending = state === "sending";
  const off = disabled || sending;

  const addFiles = (added: File[]) => {
    const wrong = added.find((file) => !takes(accept, file));
    const large = added.find((file) => maxFileSize && file.size > maxFileSize);
    setRefused(
      wrong
        ? words.wrongKind(wrong.name)
        : large && maxFileSize
          ? words.tooLarge(large.name, formatBytes(maxFileSize, maxFileSize))
          : null,
    );
    const fine = added.filter(
      (file) => takes(accept, file) && !(maxFileSize && file.size > maxFileSize),
    );
    count.current += fine.length;
    const first = count.current - fine.length;
    setFiles((now) => [...now, ...fine.map((file, index) => ({ id: first + index, file }))]);
    const [only] = fine;
    if (only)
      announce(fine.length === 1 ? words.fileAdded(only.name) : words.filesAdded(fine.length));
  };

  const {
    editor,
    root,
    list,
    listId,
    addPictures: _,
    textbox,
  } = useRichEditor({
    defaultValue: start,
    onValueChange: (next) => {
      if (state === "failed") setState("idle");
      if (!draftKey) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        keepDraft(draftKey, next);
        setDraft(isEmptyText(next) ? "none" : "kept");
      }, 400);
    },
    label: label ?? words.label,
    placeholder: placeholder ?? words.placeholder,
    tools,
    mentions,
    disabled: off,
    autoFocus,
    size: "sm",
    textClass: "vera-prose vera-rich min-h-[inherit] px-3 py-2 outline-none",
    onFiles: withFiles ? addFiles : undefined,
    onKeyDown: (event) => {
      const mod = event.ctrlKey || event.metaKey;
      if (event.key === "Enter" && !list.get() && !event.isComposing) {
        // In a list Enter makes the next item, as people expect.
        const inside = editor?.isActive("listItem") || editor?.isActive("codeBlock");
        if (mod || (sendOnEnter && !event.shiftKey && !inside)) {
          event.preventDefault();
          send();
          return true;
        }
      }
      if (mod && event.key.toLowerCase() === "k" && tools.includes("link")) {
        event.preventDefault();
        setLinking(true);
        return true;
      }
      if (
        event.key === "Escape" &&
        onCancel &&
        !list.get() &&
        editor &&
        same(savedText(editor), start)
      ) {
        event.stopPropagation();
        onCancel();
        return true;
      }
      return false;
    },
  });
  const empty = useLive(editor, (at) => isEmptyText(at ? savedText(at) : start));
  const left = useOver(editor, maxCount);
  const ready = (!empty || files.length > 0) && left >= 0 && !off;
  const actions = useTools({
    editor,
    tools,
    disabled: off,
    onLink: () => setLinking(true),
    history: false,
  });

  useEffect(() => () => clearTimeout(timer.current), []);

  useImperativeHandle(ref, () => ({
    insert: (text) => {
      if (!editor) return;
      const { content = [] } = typeof text === "string" ? fromPlainText(text) : text;
      if (isEmptyText(savedText(editor)))
        editor
          .chain()
          .setContent({ type: "doc", content }, { emitUpdate: true })
          .focus("end")
          .run();
      else intoText(editor).insertContent(content).run();
    },
    focus: () => editor && intoText(editor).run(),
  }));

  const send = async () => {
    if (!editor || !ready) return;
    const text = savedText(editor);
    const message: RichMessage = {
      text,
      plain: toPlainText(text),
      mentions: mentionsIn(text),
      files: files.map(({ file }) => file),
    };
    // A page that closes while it is sending still has it.
    keepDraft(draftKey, text);
    clearTimeout(timer.current);
    try {
      const result = onSend(message);
      if (result instanceof Promise) {
        setState("sending");
        await result;
      }
      keepDraft(draftKey, null);
      setDraft("none");
      setFiles([]);
      setRefused(null);
      setState("idle");
      setFormat(false);
      if (editor.isDestroyed) return;
      editor.commands.clearContent(false);
      // Clearing without an update keeps the draft away, so tell what shows the state.
      editor.view.dispatch(editor.state.tr.setMeta("addToHistory", false));
      requestAnimationFrame(() => !editor.isDestroyed && editor.commands.focus());
    } catch {
      setState("failed");
      announce(words.notSentShort);
    }
  };
  const type = (sign: string) => {
    if (!editor) return;
    intoText(editor).run();
    const before = editor.state.selection.$from.nodeBefore?.text ?? "";
    editor.commands.insertContent(`${before && !/\s$/.test(before) ? " " : ""}${sign}`);
  };

  return (
    <div ref={root} className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}>
      <div
        className={cn(
          "relative flex min-w-0 flex-col rounded-container border bg-input-background transition-[border-color] duration-moderate-01",
          "border-input-border hover:border-input-border-hover",
          "has-[.vera-rich:focus]:outline-2 has-[.vera-rich:focus]:-outline-offset-1 has-[.vera-rich:focus]:outline-focus",
          state === "failed" && "border-input-border-invalid",
          disabled && "opacity-60",
        )}
      >
        {tone === "note" && (
          <p className="flex items-start gap-1.5 rounded-t-[inherit] border-b border-border-subtle-01 bg-layer-group px-3 py-1.5 type-label-01 font-medium text-text-secondary">
            <Icon
              icon={LockSimple}
              size={14}
              weight="fill"
              className="h-lh shrink-0 text-support-discovery-icon"
            />
            {words.onlyYourTeam}
          </p>
        )}
        <div
          className={cn(
            "max-h-80 min-h-15 min-w-0 cursor-text overflow-y-auto overscroll-contain",
            sending && "opacity-60",
          )}
        >
          {editor && (
            <EditorContent editor={editor} className="flex min-h-15 flex-col [&>*]:flex-1" />
          )}
        </div>
        {files.length > 0 && (
          <ul aria-label={words.files} className="flex flex-wrap gap-2 px-3 pb-2">
            {files.map(({ id, file }) => (
              <FileChip
                key={id}
                file={file}
                disabled={off}
                onRemove={() => {
                  setFiles((now) => now.filter((each) => each.id !== id));
                  announce(words.fileRemoved(file.name));
                  editor?.commands.focus();
                }}
              />
            ))}
          </ul>
        )}
        {editor && (
          <Strip editor={editor} linking={linking} onLinking={setLinking} disabled={off} />
        )}
        <div
          inert={!format}
          className={cn(
            "grid transition-[grid-template-rows] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
            format ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div className="min-w-0 overflow-hidden">
            <div className="border-t border-toolbar-divider px-1.5 py-1">
              <Toolbar aria-label={shared.tools} size="sm" actions={actions} />
            </div>
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-1 px-1.5 pt-0.5 pb-1.5">
          {actions.length > 0 && (
            <ToggleButton
              variant="ghost"
              size="sm"
              iconOnly
              icon={TextAa}
              pressed={format}
              onPressedChange={setFormat}
              disabled={off}
            >
              {shared.tools}
            </ToggleButton>
          )}
          {mentions?.map(({ trigger, label: name }) => (
            <IconButton
              key={trigger}
              size="sm"
              icon={trigger === "@" ? At : Hash}
              label={words.mention(name)}
              disabled={off}
              onClick={() => type(trigger)}
            />
          ))}
          {withFiles && (
            <IconButton
              size="sm"
              icon={Paperclip}
              label={words.addFiles}
              disabled={off}
              onClick={() => picker.current?.click()}
            />
          )}
          <span className="ms-auto flex min-w-0 items-center gap-2">
            {draft === "kept" && !empty && !sending && (
              <span className="animate-enter truncate type-helper-01 text-text-secondary max-sm:hidden reduced-motion:animate-none">
                {words.draftSaved}
              </span>
            )}
            {end}
            {onCancel && (
              <Button size="sm" variant="ghost" onClick={onCancel} disabled={sending}>
                {words.cancel}
              </Button>
            )}
            <Tooltip
              content={submitLabel ?? words.send}
              shortcut={sendOnEnter ? ["enter"] : ["mod", "enter"]}
            >
              <Button
                size="sm"
                disabled={!ready && !sending}
                loading={sending}
                startIcon={<Icon icon={PaperPlaneRight} />}
                onClick={send}
              >
                {submitLabel ?? words.send}
              </Button>
            </Tooltip>
          </span>
        </div>
        <SuggestList list={list} id={listId} textbox={textbox} />
        <span id={`${listId}-help`} className="sr-only">
          {tone === "note" && `${words.onlyYourTeam}. `}
          {sendOnEnter ? words.helpEnter : words.help}
        </span>
        {withFiles && (
          <input
            ref={picker}
            type="file"
            multiple
            hidden
            accept={accept}
            aria-label={words.chooseFiles}
            onChange={(event) => {
              addFiles([...(event.currentTarget.files ?? [])]);
              event.currentTarget.value = "";
              editor?.commands.focus();
            }}
          />
        )}
      </div>
      {(state === "failed" || refused) && (
        <p
          role="alert"
          className="flex animate-enter items-start gap-1.5 type-helper-01 text-text-error reduced-motion:animate-none"
        >
          <Icon icon={WarningCircle} size={14} weight="fill" className="h-lh shrink-0" />
          {state === "failed" ? words.notSent : refused}
        </p>
      )}
      {maxCount !== undefined && left < Math.max(20, maxCount * 0.1) && (
        <CharactersLeft left={left} />
      )}
    </div>
  );
}

const same = (a: RichText, b: RichText | null) => toPlainText(a) === toPlainText(b);

function FileChip({
  file,
  disabled,
  onRemove,
}: {
  file: File;
  disabled: boolean;
  onRemove: () => void;
}): ReactElement {
  const words = useWords("messageBox", messageBoxWords);
  const picture = useMemo(() => (isImage(file) ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (picture && URL.revokeObjectURL(picture)), [picture]);
  return (
    <li className="flex max-w-60 min-w-0 animate-pop items-center gap-2 rounded-control border border-border-subtle-01 bg-layer-01 py-1 ps-1.5 pe-1 reduced-motion:animate-none">
      {picture ? (
        <img src={picture} alt="" className="size-7 shrink-0 rounded-[3px] object-cover" />
      ) : (
        <Icon icon={iconFor(file)} size={24} className="shrink-0 text-text-secondary" />
      )}
      <span className="min-w-0 flex-1">
        <span className="block type-label-01 text-text-primary">
          <TruncatedText cut="middle">{file.name}</TruncatedText>
        </span>
        <span className="block type-helper-01 text-text-secondary">{formatBytes(file.size)}</span>
      </span>
      <IconButton
        size="sm"
        icon={X}
        label={words.removeFile(file.name)}
        disabled={disabled}
        onClick={onRemove}
      />
    </li>
  );
}
