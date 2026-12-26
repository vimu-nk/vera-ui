import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  ArrowClockwise,
  CaretLeft,
  CaretRight,
  DownloadSimple,
  ImageBroken,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  X,
} from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { holdPointer } from "../lib/hold-pointer";
import { prefersReducedMotion } from "../lib/motion";
import { layer, smooth } from "../lib/overlay";
import { Spinner } from "../lib/spinner";
import { useWords } from "../lib/use-words";
import { imageViewerWords } from "./words";

export interface ViewerImage {
  id: string;
  /** The address of the picture. */
  src: string;
  /** What the picture shows, for people who can't see it. */
  alt: string;
  /** Title in the bar: a file name or a short caption. Falls back to `alt`. */
  name?: string;
  /** A smaller copy for thumbnails. */
  thumbnail?: string;
  /** Under the name: who took it and when. */
  description?: ReactNode;
}

export interface ImageViewerProps {
  /** The pictures, in order. */
  images: readonly ViewerImage[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Which picture is on screen, counted from 0. */
  index: number;
  /** Called with the picture people went to. */
  onIndexChange: (index: number) => void;
  /** The thumbnail of a picture on the page: the viewer grows out of it and shrinks back. */
  thumbnailFor?: (index: number) => HTMLElement | null | undefined;
  /** Shows a Download button. @default true */
  downloadable?: boolean;
  /** More buttons in the bar, for the picture on screen. */
  actions?: ReactNode;
}

interface View {
  scale: number;
  x: number;
  y: number;
  turn: number;
}

const START: View = { scale: 1, x: 0, y: 0, turn: 0 };
const MAX = 8;
const STEP = 1.5;

/** Carries the picture between its thumbnail and its place in the viewer, cropped to match. */
function fly(img: HTMLElement, from: HTMLElement, out: boolean): void {
  const big = img.getBoundingClientRect();
  const small = from.getBoundingClientRect();
  if (!big.width || !small.width || small.bottom < 0 || small.top > window.innerHeight) return;
  const scale = Math.max(small.width / big.width, small.height / big.height);
  const cropX = Math.max(0, (big.width - small.width / scale) / 2);
  const cropY = Math.max(0, (big.height - small.height / scale) / 2);
  const dx = small.left + small.width / 2 - (big.left + big.width / 2);
  const dy = small.top + small.height / 2 - (big.top + big.height / 2);
  const tiny = {
    transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
    clipPath: `inset(${cropY}px ${cropX}px round ${4 / scale}px)`,
  };
  const full = { transform: "none", clipPath: "inset(0px 0px round 0px)" };
  img.animate(out ? [full, tiny] : [tiny, full], {
    duration: out ? 220 : smooth.ms,
    easing: out ? "cubic-bezier(0.4, 0.14, 0.3, 1)" : smooth.easing,
    fill: out ? "forwards" : "none",
  });
}

/**
 * Pictures on the whole screen, on dark ink in both themes so nothing competes with them.
 * Zoom with the wheel, a pinch or a double click, drag to look around, and swipe or use the
 * arrow keys for the next one. It grows out of the thumbnail people pressed and shrinks back.
 */
export function ImageViewer({
  images,
  open,
  onOpenChange,
  index,
  onIndexChange,
  thumbnailFor,
  downloadable = true,
  actions,
}: ImageViewerProps): ReactElement {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <Screen
          images={images}
          open={open}
          index={Math.min(Math.max(index, 0), Math.max(images.length - 1, 0))}
          onIndexChange={onIndexChange}
          onClose={() => onOpenChange(false)}
          thumbnailFor={thumbnailFor}
          downloadable={downloadable}
          actions={actions}
        />
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

const fades = [
  "transition-opacity duration-moderate-01",
  "group-data-[starting-style]/viewer:opacity-0 group-data-[ending-style]/viewer:opacity-0",
  "group-data-[ending-style]/viewer:duration-fast-02",
].join(" ");

function Screen({
  images,
  open,
  index,
  onIndexChange,
  onClose,
  thumbnailFor,
  downloadable,
  actions,
}: Omit<ImageViewerProps, "onOpenChange"> & { onClose: () => void }) {
  const words = useWords("imageViewer", imageViewerWords);
  const popup = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(START);
  const [glide, setGlide] = useState(true);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const flown = useRef(false);
  const came = useRef(0);
  const image = images[index];
  const many = images.length > 1;

  /** Keeps the picture from being dragged off the screen. */
  const settle = useCallback((next: View): View => {
    const scale = Math.min(MAX, Math.max(1, next.scale));
    const img = picture.current;
    const area = stage.current;
    if (!img || !area || scale === 1) return { ...next, scale, x: 0, y: 0 };
    const sideways = next.turn % 180 !== 0;
    const fit = fitted(img, area, next.turn);
    const width = (sideways ? img.offsetHeight : img.offsetWidth) * fit * scale;
    const height = (sideways ? img.offsetWidth : img.offsetHeight) * fit * scale;
    const roomX = Math.max(0, (width - area.clientWidth) / 2);
    const roomY = Math.max(0, (height - area.clientHeight) / 2);
    return {
      ...next,
      scale,
      x: Math.min(roomX, Math.max(-roomX, next.x)),
      y: Math.min(roomY, Math.max(-roomY, next.y)),
    };
  }, []);

  /** Zooms around a point on the screen, so what is under the pointer stays there. */
  const zoom = useCallback(
    (to: (scale: number) => number, at?: { x: number; y: number }) => {
      const area = stage.current?.getBoundingClientRect();
      setView((now) => {
        const scale = Math.min(MAX, Math.max(1, to(now.scale)));
        const px = at && area ? at.x - (area.left + area.width / 2) : 0;
        const py = at && area ? at.y - (area.top + area.height / 2) : 0;
        const ratio = scale / now.scale;
        return settle({
          ...now,
          scale,
          x: px - (px - now.x) * ratio,
          y: py - (py - now.y) * ratio,
        });
      });
    },
    [settle],
  );

  const go = (next: number) => {
    if (next < 0 || next >= images.length || next === index) return;
    came.current = next > index ? 1 : -1;
    onIndexChange(next);
  };

  // Each picture starts whole and upright.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the picture changes
  useLayoutEffect(() => {
    setView(START);
    setGlide(false);
    setState(picture.current?.complete && picture.current.naturalWidth > 0 ? "ready" : "loading");
    strip.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "center" });
    // The neighbors load quietly, so going on is instant.
    for (const near of [images[index + 1], images[index - 1]]) {
      if (near) new Image().src = near.src;
    }
  }, [image?.id]);

  // Grow out of the thumbnail once there is a picture to show, or slide in from the side.
  useLayoutEffect(() => {
    const img = picture.current;
    if (state !== "ready" || !img || !open || prefersReducedMotion(img)) return;
    const from = thumbnailFor?.(index);
    if (!flown.current && from) fly(img, from, false);
    else if (came.current) {
      img.animate([{ opacity: 0, transform: `translateX(${came.current * 40}px)` }, {}], {
        duration: 200,
        easing: "cubic-bezier(0, 0, 0.3, 1)",
      });
      came.current = 0;
    }
    flown.current = true;
  }, [state, open, index, thumbnailFor]);

  // Shrink back into the thumbnail of whichever picture is on screen now.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when it closes
  useLayoutEffect(() => {
    if (open) return;
    const img = picture.current;
    const from = thumbnailFor?.(index);
    if (!img || prefersReducedMotion(img)) return;
    setGlide(true);
    if (from && view.scale === 1 && view.turn % 360 === 0) fly(img, from, true);
    else
      img.animate([{}, { opacity: 0, transform: "scale(0.96)" }], {
        duration: 180,
        fill: "forwards",
      });
  }, [open]);

  // React listens to the wheel passively, so the page behind would scroll.
  useEffect(() => {
    const area = stage.current;
    if (!area) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setGlide(false);
      const speed = event.ctrlKey ? 0.01 : 0.002;
      zoom((scale) => scale * Math.exp(-event.deltaY * speed), {
        x: event.clientX,
        y: event.clientY,
      });
    };
    area.addEventListener("wheel", onWheel, { passive: false });
    return () => area.removeEventListener("wheel", onWheel);
  }, [zoom]);

  /* Pointers: one drags or swipes, two pinch. */
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ x: number; y: number; moved: boolean; pinched: boolean } | null>(null);
  const gap = useRef(0);
  const [pull, setPull] = useState({ x: 0, y: 0 });

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || state !== "ready") return;
    if (!holdPointer(event.currentTarget, event.pointerId)) return;
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (fingers.current.size === 1)
      drag.current = { x: event.clientX, y: event.clientY, moved: false, pinched: false };
    else {
      if (drag.current) drag.current.pinched = true;
      gap.current = 0;
      setPull({ x: 0, y: 0 });
    }
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const last = fingers.current.get(event.pointerId);
    const start = drag.current;
    if (!last || !start) return;
    const here = { x: event.clientX, y: event.clientY };
    fingers.current.set(event.pointerId, here);
    if (fingers.current.size === 2) {
      const [a, b] = [...fingers.current.values()] as [typeof here, typeof here];
      const apart = Math.hypot(a.x - b.x, a.y - b.y);
      const from = gap.current;
      if (from) {
        setGlide(false);
        zoom((scale) => scale * (apart / from), { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      }
      gap.current = apart;
      return;
    }
    if (Math.hypot(here.x - start.x, here.y - start.y) > 4) start.moved = true;
    if (view.scale > 1) {
      setGlide(false);
      setView((now) => settle({ ...now, x: now.x + here.x - last.x, y: now.y + here.y - last.y }));
    } else if (event.pointerType !== "mouse" && !start.pinched && start.moved) {
      const x = here.x - start.x;
      const y = here.y - start.y;
      setGlide(false);
      setPull(Math.abs(x) > Math.abs(y) ? { x: many ? x : 0, y: 0 } : { x: 0, y: Math.max(0, y) });
    }
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    fingers.current.delete(event.pointerId);
    if (fingers.current.size) return;
    drag.current = null;
    gap.current = 0;
    setGlide(true);
    if (event.type === "pointerup") {
      if (pull.x < -60) go(index + 1);
      else if (pull.x > 60) go(index - 1);
      else if (pull.y > 100) onClose();
    }
    setPull({ x: 0, y: 0 });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const zoomed = view.scale > 1;
    const move = (x: number, y: number) =>
      setView((now) => settle({ ...now, x: now.x + x * 80, y: now.y + y * 80 }));
    const act: Record<string, () => void> = {
      ArrowRight: () => (zoomed ? move(-1, 0) : go(index + 1)),
      ArrowLeft: () => (zoomed ? move(1, 0) : go(index - 1)),
      ArrowDown: () => zoomed && move(0, -1),
      ArrowUp: () => zoomed && move(0, 1),
      PageDown: () => go(index + 1),
      PageUp: () => go(index - 1),
      Home: () => go(0),
      End: () => go(images.length - 1),
      "+": () => zoom((scale) => scale * STEP),
      "=": () => zoom((scale) => scale * STEP),
      "-": () => zoom((scale) => scale / STEP),
      "0": () => setView((now) => ({ ...START, turn: now.turn })),
      r: () => turn(),
    };
    const run = act[event.key];
    if (!run) return;
    event.preventDefault();
    setGlide(true);
    run();
  };
  const turn = () => {
    setGlide(true);
    setView((now) => ({ ...START, turn: now.turn + 90 }));
  };

  const percent = `${Math.round(view.scale * 100)}%`;
  const fit =
    picture.current && stage.current ? fitted(picture.current, stage.current, view.turn) : 1;
  const name = image?.name ?? image?.alt ?? "";

  return (
    <BaseDialog.Popup
      ref={popup}
      data-theme="dark"
      data-vera-viewer=""
      initialFocus={popup}
      onKeyDown={onKeyDown}
      className={cn(
        "group/viewer fixed inset-0 flex flex-col bg-viewer-background text-viewer-text outline-none",
        "transition-[background-color] duration-moderate-02 data-[starting-style]:bg-transparent data-[ending-style]:bg-transparent",
        layer.dialog,
      )}
    >
      <div
        className={cn(
          "relative z-1 flex min-h-12 shrink-0 items-center gap-2 border-b border-viewer-border bg-viewer-bar-background px-2 ps-4",
          "pt-[env(safe-area-inset-top)]",
          fades,
        )}
      >
        <div className="flex min-w-0 flex-1 items-baseline gap-3 py-1.5">
          <div className="min-w-0">
            <BaseDialog.Title className="truncate type-heading-compact-01 text-viewer-text">
              {name}
            </BaseDialog.Title>
            {image?.description && (
              <div className="truncate type-helper-01 text-viewer-text-muted">
                {image.description}
              </div>
            )}
          </div>
          {many && (
            <span
              role="status"
              className="shrink-0 type-helper-01 text-viewer-text-muted tabular-nums"
            >
              <span className="sr-only">{name}, </span>
              {words.position(index + 1, images.length)}
            </span>
          )}
        </div>
        <div role="toolbar" aria-label={words.tools} className="flex shrink-0 items-center gap-0.5">
          {actions}
          <div className="hidden items-center gap-0.5 md:flex">
            <IconButton
              icon={MagnifyingGlassMinus}
              label={words.zoomOut}
              shortcut={["-"]}
              tooltipSide="bottom"
              disabled={view.scale <= 1}
              focusableWhenDisabled
              onClick={() => {
                setGlide(true);
                zoom((scale) => scale / STEP);
              }}
            />
            <Button
              variant="ghost"
              className="w-15 px-0 tabular-nums"
              aria-label={words.resetZoom(percent)}
              disabled={state === "failed"}
              focusableWhenDisabled
              onClick={() => {
                setGlide(true);
                setView((now) => ({ ...START, turn: now.turn }));
              }}
            >
              {percent}
            </Button>
            <IconButton
              icon={MagnifyingGlassPlus}
              label={words.zoomIn}
              shortcut={["+"]}
              tooltipSide="bottom"
              disabled={view.scale >= MAX || state === "failed"}
              focusableWhenDisabled
              onClick={() => {
                setGlide(true);
                zoom((scale) => scale * STEP);
              }}
            />
          </div>
          <IconButton
            icon={ArrowClockwise}
            label={words.rotate}
            shortcut={["r"]}
            tooltipSide="bottom"
            disabled={state === "failed"}
            focusableWhenDisabled
            onClick={turn}
          />
          {downloadable && image && state !== "failed" && (
            <IconButton
              icon={DownloadSimple}
              label={words.download}
              tooltipSide="bottom"
              href={image.src}
              target="_blank"
              {...{ download: name }}
            />
          )}
          <IconButton
            icon={X}
            label={words.close}
            shortcut={["Esc"]}
            tooltipSide="bottom"
            onClick={onClose}
          />
        </div>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* biome-ignore lint/a11y/noStaticElementInteractions: every gesture here also has a button or a key */}
        <div
          ref={stage}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={(event) => {
            setGlide(true);
            const at = { x: event.clientX, y: event.clientY };
            zoom((scale) => (scale > 1 ? 1 : 2.5), at);
          }}
          className={cn(
            "absolute inset-2 flex touch-none items-center justify-center select-none md:inset-x-16 md:inset-y-4",
            view.scale > 1 && "cursor-grab active:cursor-grabbing",
          )}
        >
          <div
            ref={mover}
            className={cn(
              "flex size-full items-center justify-center",
              glide &&
                "transition-transform duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
            )}
            style={{
              transform: `translate(${view.x + pull.x}px, ${view.y + pull.y}px) rotate(${view.turn}deg) scale(${view.scale * fit * (1 - Math.min(pull.y, 300) / 1500)})`,
            }}
          >
            {image && state !== "failed" && (
              <img
                key={`${image.id}-${attempt}`}
                ref={picture}
                src={image.src}
                alt={image.alt}
                draggable={false}
                onLoad={() => setState("ready")}
                onError={() => setState("failed")}
                className={cn(
                  "max-h-full max-w-full rounded-[2px] object-contain",
                  state === "loading" && "opacity-0",
                )}
              />
            )}
          </div>
          {state === "loading" && (
            <span className="absolute flex items-center gap-2 type-body-compact-01 text-viewer-text-muted">
              <Spinner className="size-5" /> {words.loading}
            </span>
          )}
          {state === "failed" && (
            <div role="alert" className="absolute flex flex-col items-center gap-3 text-center">
              <Icon icon={ImageBroken} size={40} weight="light" className="text-viewer-icon" />
              <p className="type-body-01">{words.failed}</p>
              <Button
                variant="secondary"
                size="sm"
                startIcon={<Icon icon={ArrowClockwise} />}
                onClick={() => {
                  setAttempt(attempt + 1);
                  setState("loading");
                }}
              >
                {words.tryAgain}
              </Button>
            </div>
          )}
        </div>
        {many && (
          <>
            <Side side="start" disabled={index === 0} onClick={() => go(index - 1)} />
            <Side side="end" disabled={index === images.length - 1} onClick={() => go(index + 1)} />
          </>
        )}
      </div>

      {many && (
        <div
          className={cn(
            "relative z-1 shrink-0 border-t border-viewer-border bg-viewer-bar-background pb-[env(safe-area-inset-bottom)]",
            fades,
          )}
        >
          <div ref={strip} className="mx-auto flex w-fit max-w-full gap-1.5 overflow-x-auto p-2">
            {images.map((each, at) => (
              <button
                key={each.id}
                type="button"
                aria-label={words.picture(each.name ?? each.alt, at + 1, images.length)}
                aria-current={at === index ? "true" : undefined}
                onClick={() => go(at)}
                className={cn(
                  "size-12 shrink-0 cursor-pointer overflow-hidden rounded-file border-2 transition-[border-color,opacity] duration-fast-02 max-md:size-10",
                  "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-viewer-focus",
                  at === index
                    ? "border-viewer-thumb-border-selected"
                    : "border-transparent opacity-60 hover:opacity-100",
                )}
              >
                <img
                  src={each.thumbnail ?? each.src}
                  alt=""
                  draggable={false}
                  className="size-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </BaseDialog.Popup>
  );
}

/** How much a turned picture must shrink to still fit. */
function fitted(img: HTMLImageElement, area: HTMLElement, turn: number): number {
  if (turn % 180 === 0 || !img.offsetWidth) return 1;
  return Math.min(
    area.clientWidth / img.offsetHeight,
    area.clientHeight / img.offsetWidth,
    Math.max(1, img.naturalWidth / img.offsetWidth),
  );
}

function Side({
  side,
  disabled,
  onClick,
}: {
  side: "start" | "end";
  disabled: boolean;
  onClick: () => void;
}) {
  const words = useWords("imageViewer", imageViewerWords);
  return (
    <div
      className={cn(
        "absolute inset-y-0 z-1 hidden items-center md:flex",
        side === "start" ? "start-3" : "end-3",
        fades,
      )}
    >
      <IconButton
        icon={side === "start" ? CaretLeft : CaretRight}
        label={side === "start" ? words.previous : words.next}
        shortcut={[side === "start" ? "left" : "right"]}
        tooltipSide={side === "start" ? "right" : "left"}
        size="lg"
        disabled={disabled}
        focusableWhenDisabled
        onClick={onClick}
      />
    </div>
  );
}
