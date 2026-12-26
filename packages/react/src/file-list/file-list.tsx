import { DownloadSimple, Trash } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useRef, useState } from "react";
import { ConfirmPopover } from "../confirm-popover/confirm-popover";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { Thumb } from "../image-viewer/image-gallery";
import { ImageViewer, type ViewerImage } from "../image-viewer/image-viewer";
import { cn } from "../lib/cn";
import { formatBytes, iconFor, isImage } from "../lib/files";
import type { DateValue } from "../lib/time";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { RelativeTime } from "../relative-time/relative-time";
import { TruncatedText } from "../truncated-text/truncated-text";
import { fileListWords } from "./words";

export interface FileListItem {
  id: string;
  /** With its ending: "contract-2026.pdf". Long names are cut in the middle, so the ending stays. */
  name: string;
  /** Where it is. Without it the file is only listed. */
  href?: string;
  /** Its type, such as "application/pdf". Worked out from the name when missing. */
  type?: string;
  /** In bytes. */
  size?: number;
  /** When it was added. */
  date?: DateValue;
  /** Who added it. */
  by?: string;
  /** A smaller copy of a picture. */
  thumbnail?: string;
  /** Something small at the end, such as a Lozenge that says "Signed". */
  end?: ReactNode;
}

export interface FileListProps {
  /** The files, in the order to show them. */
  files: readonly FileListItem[];
  /** Names the list for screen readers: "Contract Files". */
  label: string;
  /** Pictures open in the Image Viewer, everything else in a new tab. Set this to do it your way. */
  onOpen?: (file: FileListItem) => void;
  /** Shows a Download button on files with `href`. @default true */
  downloadable?: boolean;
  /** Shows a Remove button, with a short question first. */
  onRemove?: (id: string) => unknown;
  /** Shown when there are no files. @default "No files yet." */
  empty?: ReactNode;
  className?: string;
}

/** The files on a record. For adding files, put a File Upload above it. */
export function FileList({
  files,
  label,
  onOpen,
  downloadable = true,
  onRemove,
  empty,
  className,
}: FileListProps): ReactElement {
  const words = useWords("fileList", fileListWords);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const pictures = files.filter((file) => file.href && isImage(file));
  const images: ViewerImage[] = pictures.map((file) => ({
    id: file.id,
    src: file.href as string,
    alt: file.name,
    name: file.name,
    thumbnail: file.thumbnail,
    description: file.by,
  }));

  if (files.length === 0)
    return (
      <p className={cn("type-body-compact-01 text-file-meta", className)}>{empty ?? words.empty}</p>
    );

  return (
    <>
      <ul
        ref={list}
        aria-label={label}
        tabIndex={-1}
        className={cn("@container divide-y divide-file-divider outline-none", className)}
      >
        {files.map((file) => {
          const picture = isImage(file) && file.href;
          const linkClass = cn(
            "block min-w-0 cursor-pointer text-start type-body-compact-01 font-medium text-file-name underline-offset-[0.2em] group-hover/file:underline",
            "outline-none after:absolute after:inset-0 after:rounded-file focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus",
          );
          const title = (
            <TruncatedText cut="middle" interactive={false}>
              {file.name}
            </TruncatedText>
          );
          const meta = [
            { id: "size", part: file.size !== undefined && formatBytes(file.size) },
            { id: "by", part: file.by },
            { id: "date", part: file.date && <RelativeTime date={file.date} /> },
          ].filter((each) => each.part);
          return (
            <li
              key={file.id}
              className={cn(
                "group/file relative flex min-w-0 items-center gap-3 px-2 py-2 compact:py-1",
                (file.href || onOpen) &&
                  "isolate before:absolute before:inset-x-0 before:inset-y-0.5 before:-z-1 before:rounded-file before:transition-colors before:duration-fast-02 hover:before:bg-file-background-hover",
              )}
            >
              <span
                aria-hidden="true"
                data-thumb={file.id}
                className={cn(
                  "group/thumb flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-file",
                  picture
                    ? "border border-file-thumb-border bg-file-thumb-background"
                    : "text-file-icon",
                )}
              >
                {picture ? (
                  <Thumb src={file.thumbnail ?? picture} />
                ) : (
                  <Icon icon={iconFor(file)} size={28} weight="light" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                {onOpen || picture ? (
                  <button
                    type="button"
                    className={cn(linkClass, "max-w-full")}
                    aria-haspopup={picture && !onOpen ? "dialog" : undefined}
                    onClick={() => {
                      if (onOpen) return onOpen(file);
                      setIndex(pictures.indexOf(file));
                      setOpen(true);
                    }}
                  >
                    {title}
                  </button>
                ) : file.href ? (
                  <a
                    href={file.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {title}
                    <span className="sr-only"> {words.newTab}</span>
                  </a>
                ) : (
                  <span className="block type-body-compact-01 font-medium text-file-name">
                    {title}
                  </span>
                )}
                {meta.length > 0 && (
                  <div className="mt-0.5 flex min-w-0 flex-wrap gap-x-1.5 type-helper-01 text-file-meta">
                    {meta.map(({ id, part }) => (
                      <span
                        key={id}
                        className="relative z-1 not-last:after:ms-1.5 not-last:after:content-['·']"
                      >
                        {part}
                      </span>
                    ))}
                  </div>
                )}
                {/* Too narrow for it beside the name: it goes underneath. */}
                {file.end && <div className="mt-1 @md:hidden">{file.end}</div>}
              </div>
              {file.end && <span className="hidden shrink-0 @md:block">{file.end}</span>}
              {((downloadable && file.href) || onRemove) && (
                <span className="relative z-1 flex shrink-0 items-center">
                  {downloadable && file.href && (
                    <IconButton
                      icon={DownloadSimple}
                      label={words.download(file.name)}
                      size="sm"
                      href={file.href}
                      {...{ download: file.name }}
                    />
                  )}
                  {onRemove && (
                    <ConfirmPopover
                      title={words.removeTitle}
                      description={file.name}
                      confirmLabel={words.remove}
                      onConfirm={async () => {
                        await onRemove(file.id);
                        announce(words.wasRemoved(file.name));
                        list.current?.focus();
                      }}
                    >
                      <IconButton icon={Trash} label={words.removeFile(file.name)} size="sm" />
                    </ConfirmPopover>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {images.length > 0 && !onOpen && (
        <ImageViewer
          images={images}
          open={open}
          onOpenChange={setOpen}
          index={index}
          onIndexChange={setIndex}
          downloadable={downloadable}
          thumbnailFor={(at) =>
            list.current?.querySelector<HTMLElement>(
              `[data-thumb="${CSS.escape(pictures[at]?.id ?? "")}"]`,
            )
          }
        />
      )}
    </>
  );
}
