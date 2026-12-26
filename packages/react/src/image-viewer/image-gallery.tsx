import { ImageBroken } from "@phosphor-icons/react";
import { type ReactElement, useCallback, useRef, useState } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { ImageViewer, type ImageViewerProps, type ViewerImage } from "./image-viewer";
import { imageViewerWords } from "./words";

export interface ImageGalleryProps extends Pick<ImageViewerProps, "downloadable" | "actions"> {
  /** The pictures, in order. */
  images: readonly ViewerImage[];
  /** Names the list for screen readers: "Vehicle Photos". */
  label: string;
  /** Thumbnails to show. The last one says how many more there are. */
  max?: number;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE = { sm: "size-14", md: "size-20", lg: "size-32" };

/** Square thumbnails that open in the Image Viewer. */
export function ImageGallery({
  images,
  label,
  max,
  size = "md",
  downloadable,
  actions,
  className,
}: ImageGalleryProps): ReactElement {
  const words = useWords("imageViewer", imageViewerWords);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const shown = max && images.length > max ? images.slice(0, max) : images;
  const rest = images.length - shown.length;
  const thumbnailFor = useCallback(
    (at: number) =>
      list.current?.querySelectorAll<HTMLElement>("button")[Math.min(at, shown.length - 1)],
    [shown.length],
  );
  return (
    <>
      <ul ref={list} aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
        {shown.map((image, at) => {
          const last = rest > 0 && at === shown.length - 1;
          return (
            <li key={image.id}>
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={last ? words.more(image.alt, rest) : (image.name ?? image.alt)}
                onClick={() => {
                  setIndex(at);
                  setOpen(true);
                }}
                className={cn(
                  "group/thumb relative block cursor-zoom-in overflow-hidden rounded-file border border-file-thumb-border bg-file-thumb-background",
                  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  SIZE[size],
                )}
              >
                <Thumb src={image.thumbnail ?? image.src} />
                {last && (
                  <span className="absolute inset-0 flex items-center justify-center bg-gray-975/70 type-heading-compact-02 text-white">
                    +{rest}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <ImageViewer
        images={images}
        open={open}
        onOpenChange={setOpen}
        index={index}
        onIndexChange={setIndex}
        thumbnailFor={thumbnailFor}
        downloadable={downloadable}
        actions={actions}
      />
    </>
  );
}

/** A small picture that falls back to an icon when it can't load. */
export function Thumb({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span className="flex size-full items-center justify-center text-file-icon">
        <Icon icon={ImageBroken} weight="light" />
      </span>
    );
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
      className="size-full object-cover transition-[scale] duration-moderate-02 ease-productive-standard group-hover/thumb:scale-105 reduced-motion:transition-none reduced-motion:group-hover/thumb:scale-100"
    />
  );
}
