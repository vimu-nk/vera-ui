import { ArrowClockwise, CheckCircle, UploadSimple, WarningCircle, X } from "@phosphor-icons/react";
import {
  type DragEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { formatBytes, iconFor } from "../lib/files";
import { hint } from "../lib/hint";
import { useWords } from "../lib/use-words";
import { fileUploadWords } from "./words";

export type UploadStatus = "ready" | "uploading" | "done" | "error";

export interface UploadFile {
  id: string;
  file: File;
  status: UploadStatus;
  /** 0 to 100 while uploading. */
  progress: number;
  error?: string;
  /** False for files refused before upload (wrong type, too big), which cannot be retried. */
  retryable?: boolean;
}

/** What a row that the app draws can do. */
export interface UploadFileActions {
  /** Takes the file out, and stops its upload. */
  remove: () => void;
  /** Uploads it again, after an upload that failed. */
  retry?: () => void;
}

export interface UploadHelpers {
  /** Report progress from 0 to 100. */
  onProgress: (percent: number) => void;
  /** Aborts when the person cancels or removes the file. Pass it to fetch. */
  signal: AbortSignal;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .some((rule) =>
      rule.startsWith(".")
        ? name.endsWith(rule)
        : rule.endsWith("/*")
          ? type.startsWith(rule.slice(0, -1))
          : type === rule,
    );
}

export interface FileUploadProps {
  /** File types allowed, as in an `<input type="file">`: "image/*,.pdf". */
  accept?: string;
  /** Whether people can add more than one file. @default true */
  multiple?: boolean;
  /** Largest file allowed, in bytes: `25 * 1024 * 1024` or `25_000_000`. Both read "25 MB". */
  maxSize?: number;
  /** Most files allowed. */
  maxFiles?: number;
  /**
   * Uploads one file. Call `onProgress` as it goes and throw to show an error with Retry.
   * Leave it out to only collect files, for example to send them with the form.
   */
  onUpload?: (file: File, helpers: UploadHelpers) => Promise<void>;
  /** Called whenever the list changes. */
  onFilesChange?: (files: UploadFile[]) => void;
  /** "dropzone" is a large drop area; "button" is a single button for tight spaces. @default "dropzone" */
  variant?: "dropzone" | "button";
  /**
   * Draws what is inside a row yourself, for example with a field for the name of each file. The
   * box around it, the checks and the messages for screen readers stay. Show `file.error` and a
   * button that calls `remove`. `retry` is there only for an upload that can be tried again.
   */
  renderFile?: (file: UploadFile, actions: UploadFileActions) => ReactNode;
  /** A hint in a full sentence, such as "PDF or JPG, up to 10 MB." */
  hint?: ReactNode;
  /** @default "Drag files here or" */
  dropText?: string;
  /** @default "Choose Files" (or "Choose File") */
  buttonLabel?: string;
  /** Files are sent with the form under this name when there is no `onUpload`. */
  name?: string;
  disabled?: boolean;
  /** Names the upload for screen readers when there is no Field label. */
  "aria-label"?: string;
  className?: string;
}

/**
 * Add files by dragging them in or choosing them. Each file shows its size, upload progress
 * and a clear error with Retry, and files that are too big or the wrong type are caught before
 * uploading. Progress and results are read out to screen readers.
 */
export function FileUpload({
  accept,
  multiple = true,
  maxSize,
  maxFiles,
  onUpload,
  onFilesChange,
  variant = "dropzone",
  renderFile,
  hint,
  dropText,
  buttonLabel,
  name,
  disabled = false,
  "aria-label": ariaLabel,
  className,
}: FileUploadProps): ReactElement {
  const words = useWords("fileUpload", fileUploadWords);
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const hiddenRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const controllers = useRef(new Map<string, AbortController>());
  const hintId = useId();
  const listId = useId();
  const label = buttonLabel ?? (multiple ? words.chooseFiles : words.chooseFile);

  const update = (updater: (previous: UploadFile[]) => UploadFile[]) => {
    setFiles((previous) => updater(previous));
  };

  useEffect(() => {
    onFilesChange?.(files);
    // Put ready files into a real file input, so a plain form submit sends them.
    if (name && hiddenRef.current && typeof DataTransfer !== "undefined") {
      const transfer = new DataTransfer();
      for (const item of files) if (item.status !== "error") transfer.items.add(item.file);
      hiddenRef.current.files = transfer.files;
    }
  }, [files, name, onFilesChange]);

  useEffect(() => {
    const running = controllers.current;
    return () => {
      for (const controller of running.values()) controller.abort();
    };
  }, []);

  const upload = (item: UploadFile) => {
    if (!onUpload) return;
    const controller = new AbortController();
    controllers.current.set(item.id, controller);
    update((list) =>
      list.map((f) =>
        f.id === item.id ? { ...f, status: "uploading", progress: 0, error: undefined } : f,
      ),
    );
    onUpload(item.file, {
      signal: controller.signal,
      onProgress: (percent) =>
        update((list) =>
          list.map((f) =>
            f.id === item.id
              ? { ...f, progress: Math.max(0, Math.min(100, Math.round(percent))) }
              : f,
          ),
        ),
    })
      .then(() => {
        if (controller.signal.aborted) return;
        update((list) =>
          list.map((f) => (f.id === item.id ? { ...f, status: "done", progress: 100 } : f)),
        );
        setAnnouncement(words.wasUploaded(item.file.name));
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        const message = reason instanceof Error && reason.message ? reason.message : words.failed;
        update((list) =>
          list.map((f) =>
            f.id === item.id ? { ...f, status: "error", error: message, retryable: true } : f,
          ),
        );
        setAnnouncement(words.notUploaded(item.file.name, message));
      })
      .finally(() => controllers.current.delete(item.id));
  };

  const add = (incoming: File[]) => {
    if (disabled || incoming.length === 0) return;
    const room =
      maxFiles === undefined
        ? Number.POSITIVE_INFINITY
        : maxFiles - files.filter((f) => f.status !== "error").length;
    const chosen = multiple ? incoming : incoming.slice(0, 1);
    const added: UploadFile[] = chosen.map((file, index) => {
      const id = `${Date.now()}-${index}-${file.name}`;
      let error: string | undefined;
      if (!matchesAccept(file, accept)) error = words.wrongType;
      else if (maxSize !== undefined && file.size > maxSize)
        error = words.tooLarge(formatBytes(maxSize, maxSize));
      else if (index >= room) error = words.tooMany(maxFiles ?? 0);
      return {
        id,
        file,
        status: error ? "error" : onUpload ? "uploading" : "ready",
        progress: 0,
        error,
        retryable: false,
      };
    });
    update((list) => (multiple ? [...list, ...added] : added));
    setAnnouncement(words.wereAdded(added.length));
    for (const item of added) if (item.status === "uploading") upload(item);
  };

  const remove = (item: UploadFile) => {
    controllers.current.get(item.id)?.abort();
    controllers.current.delete(item.id);
    update((list) => list.filter((f) => f.id !== item.id));
    setAnnouncement(words.wasRemoved(item.file.name));
    buttonRef.current?.focus();
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    add(Array.from(event.dataTransfer.files));
  };

  const picker = (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-label={ariaLabel ?? label}
        aria-describedby={hint ? hintId : undefined}
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          add(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      <Button
        ref={buttonRef}
        variant="secondary"
        startIcon={<Icon icon={UploadSimple} />}
        disabled={disabled}
        aria-describedby={hint ? hintId : undefined}
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </Button>
    </>
  );

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      {variant === "dropzone" ? (
        // biome-ignore lint/a11y/noStaticElementInteractions: dropping is a pointer extra; the button is the keyboard way in.
        <div
          onDragEnter={(event) => {
            event.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null))
              setDragging(false);
          }}
          onDrop={onDrop}
          data-dragging={dragging || undefined}
          data-disabled={disabled || undefined}
          className={cn(
            "flex flex-col items-center justify-center gap-3 rounded-upload border border-dashed border-upload-border bg-upload-background px-6 py-8 text-center",
            "transition-[background-color,border-color,scale] duration-fast-02 ease-productive-standard",
            "data-[dragging]:scale-[1.01] data-[dragging]:border-solid data-[dragging]:border-upload-border-active data-[dragging]:bg-upload-background-active",
            "reduced-motion:data-[dragging]:scale-100",
            "data-[disabled]:border-input-border-disabled",
          )}
        >
          <Icon icon={UploadSimple} size="xl" weight="light" className="text-upload-icon" />
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 type-body-compact-01 text-upload-text">
            <span className="max-md:hidden pointer-coarse:hidden">{dropText ?? words.drop}</span>
            {picker}
          </div>
          {hint && (
            <p id={hintId} className="type-helper-01 text-field-description">
              {hint}
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-1.5">
          {picker}
          {hint && (
            <p id={hintId} className="type-helper-01 text-field-description">
              {hint}
            </p>
          )}
        </div>
      )}
      {files.length > 0 && (
        <ul id={listId} aria-label={words.files} className="m-0 flex list-none flex-col gap-2 p-0">
          {files.map((item) => {
            const actions = {
              remove: () => remove(item),
              retry:
                onUpload && item.status === "error" && item.retryable
                  ? () => upload(item)
                  : undefined,
            };
            return (
              <li
                key={item.id}
                data-status={item.status}
                className={cn(
                  "flex animate-enter items-center gap-3 rounded-upload border border-upload-file-border bg-upload-file-background px-3 py-2.5 reduced-motion:animate-none",
                  "data-[status=error]:border-upload-error-border",
                )}
              >
                {renderFile ? (
                  renderFile(item, actions)
                ) : (
                  <FileRow item={item} limit={maxSize} {...actions} />
                )}
              </li>
            );
          })}
        </ul>
      )}
      {name && (
        <input
          ref={hiddenRef}
          type="file"
          name={name}
          multiple={multiple}
          hidden
          tabIndex={-1}
          aria-hidden="true"
        />
      )}
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}

function FileRow({
  item,
  limit,
  remove,
  retry,
}: UploadFileActions & {
  item: UploadFile;
  /** The largest size, so that both are counted the same way. */
  limit?: number;
}): ReactElement {
  const words = useWords("fileUpload", fileUploadWords);
  const { file, status, progress, error } = item;
  return (
    <>
      <Icon icon={iconFor(file)} size="lg" weight="light" className="shrink-0 text-upload-icon" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline gap-2">
          <span
            className="truncate type-body-compact-01 font-medium"
            {...hint(file.name, { whenCut: true })}
          >
            {file.name}
          </span>
          <span className="shrink-0 type-helper-01 tabular-nums text-field-description">
            {formatBytes(file.size, limit)}
          </span>
        </div>
        {status === "uploading" && (
          <div className="flex items-center gap-2">
            <div
              role="progressbar"
              aria-label={words.uploading(file.name)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="h-1 flex-1 overflow-hidden rounded-full bg-upload-progress-track"
            >
              <div
                className="h-full rounded-full bg-upload-progress-fill transition-[width] duration-moderate-01 ease-productive-standard"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="w-9 shrink-0 text-end type-helper-01 tabular-nums text-field-description">
              {progress}%
            </span>
          </div>
        )}
        {status === "done" && (
          <span className="flex items-center gap-1 type-helper-01 text-field-description">
            <Icon
              icon={CheckCircle}
              size="sm"
              weight="fill"
              className="animate-pop text-upload-success reduced-motion:animate-none"
            />
            {words.uploaded}
          </span>
        )}
        {status === "error" && (
          <span className="flex items-center gap-1 type-helper-01 text-upload-error">
            <Icon icon={WarningCircle} size="sm" weight="fill" className="shrink-0" />
            {error}
          </span>
        )}
      </div>
      {retry && (
        <IconButton
          icon={ArrowClockwise}
          label={words.retry(file.name)}
          size="sm"
          onClick={retry}
        />
      )}
      <IconButton
        icon={X}
        label={status === "uploading" ? words.cancel(file.name) : words.remove(file.name)}
        size="sm"
        onClick={remove}
      />
    </>
  );
}
