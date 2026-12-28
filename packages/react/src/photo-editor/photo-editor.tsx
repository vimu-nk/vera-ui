import { ArrowClockwise, Camera } from "@phosphor-icons/react";
import {
  type DragEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { Dialog, DialogContent } from "../dialog/dialog";
import { ErrorText } from "../field/field";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { formatBytes } from "../lib/files";
import { holdPointer } from "../lib/hold-pointer";
import { useWords } from "../lib/use-words";
import type { PortraitGender, PortraitLook } from "../portrait/looks";
import { wholeLook } from "../portrait/looks";
import { Portrait } from "../portrait/portrait";
import { PortraitEditor } from "../portrait-editor/portrait-editor";
import { Slider } from "../slider/slider";
import {
  cutOut,
  keepFilled,
  MAX_ZOOM,
  type PhotoSize,
  type PhotoView,
  turned,
  zoomAt,
} from "./crop";
import { photoEditorWords } from "./words";

/** The frame that people fill, in pixels on the screen. */
const FRAME = 240;
const START: PhotoView = { zoom: 1, x: 0, y: 0, turn: 0 };
/** The sizes an Avatar really has, so people see whether a face still reads when it is small. */
const COPIES = [64, 40, 24];
const STEP = 0.05;

export interface PhotoEditorProps {
  /** Whose photo it is: "Nicole Parker". Gives the initials while there is no photo. */
  name: string;
  /** The address of the photo they have now. */
  image?: string;
  /**
   * Gets the finished square photo. Return a promise while you send it: the window stays open
   * until it is there, and says so if it fails.
   */
  onSave: (photo: File) => unknown;
  /** The portrait they made, when they have no photo. A photo goes first. */
  portrait?: PortraitLook;
  /**
   * Lets people make a portrait in place of a photo, and gets the look. Store it, and forget the
   * photo. A promise works as in `onSave`. Without it, and for things, there is no such button.
   */
  onSavePortrait?: (look: Required<PortraitLook>) => unknown;
  /** Where a new portrait starts, when the person told you. Never guess it. @default "neutral" */
  gender?: PortraitGender;
  /** Called when people take their photo or portrait away. Without it there is no Remove button. */
  onRemove?: () => void;
  /** People are round; companies and teams are square. @default "person" */
  kind?: "person" | "thing";
  /** Width and height of the saved photo, in pixels. @default 512 */
  pixels?: number;
  /** Largest file that people can choose, in bytes. */
  maxSize?: number;
  disabled?: boolean;
  className?: string;
}

interface Chosen {
  file: File;
  url: string;
}

/**
 * The photo of a person or the logo of a company, with a way to change it. People choose a file
 * or drop it on the avatar, then move, zoom and turn it until it sits well in the frame.
 */
export function PhotoEditor({
  name,
  image,
  onSave,
  portrait,
  onSavePortrait,
  gender,
  onRemove,
  kind = "person",
  pixels = 512,
  maxSize,
  disabled = false,
  className,
}: PhotoEditorProps): ReactElement {
  const words = useWords("photoEditor", photoEditorWords);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const errorId = useId();
  const [open, setOpen] = useState<"photo" | "portrait" | null>(null);
  const [chosen, setChosen] = useState<Chosen | null>(null);
  // What people just did shows at once, until the app comes with a new address.
  const [own, setOwn] = useState<{ over: string; url?: string; look?: PortraitLook } | null>(null);
  // Every portrait window starts fresh.
  const [round, setRound] = useState(0);
  const [error, setError] = useState("");
  const [said, setSaid] = useState("");
  const [dragging, setDragging] = useState(false);
  const given = JSON.stringify([image, portrait]);
  const { url: shown, look } = own?.over === given ? own : { url: image, look: portrait };
  const drawn = shown || !look ? undefined : look;

  const url = chosen?.url;
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  const ownUrl = own?.url;
  useEffect(() => () => void (ownUrl && URL.revokeObjectURL(ownUrl)), [ownUrl]);

  const choose = async (file: File | undefined) => {
    if (!file || disabled) return;
    setSaid("");
    if (maxSize !== undefined && file.size > maxSize)
      return setError(words.tooLarge(formatBytes(maxSize, maxSize)));
    const next = { file, url: URL.createObjectURL(file) };
    const probe = new Image();
    probe.src = next.url;
    try {
      await probe.decode();
    } catch {
      URL.revokeObjectURL(next.url);
      return setError(words.notAPicture);
    }
    setError("");
    setChosen(next);
    setOpen("photo");
  };
  const save = async (photo: File) => {
    await onSave(photo);
    setOwn({ over: given, url: URL.createObjectURL(photo) });
    setOpen(null);
    setSaid(words.wasSaved);
  };
  const saveLook = async (next: Required<PortraitLook>) => {
    await onSavePortrait?.(next);
    setOwn({ over: given, look: next });
    setOpen(null);
    setError("");
    setSaid(words.portraitWasSaved);
  };

  return (
    <div className={cn("flex w-fit max-w-full flex-col gap-2", className)}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: dropping is an extra; the button is the keyboard way in. */}
      <div
        className="flex flex-wrap items-center gap-4"
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(event: DragEvent) => {
          event.preventDefault();
          setDragging(false);
          void choose(event.dataTransfer.files[0]);
        }}
      >
        <Avatar
          name={name}
          image={shown ?? (drawn && <Portrait look={drawn} />)}
          kind={kind}
          size="2xl"
          className={cn(
            "outline-2 outline-offset-2 outline-transparent transition-[outline-color] duration-fast-02",
            kind === "person" ? "rounded-avatar" : "rounded-overlay",
            dragging && "outline-photo-frame-active",
          )}
        />
        <div className="flex flex-wrap gap-2">
          <input
            ref={input}
            type="file"
            accept="image/*"
            disabled={disabled}
            aria-label={shown ? words.change : words.add}
            tabIndex={-1}
            className="sr-only"
            onChange={(event) => {
              void choose(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <Button
            ref={button}
            variant="secondary"
            startIcon={<Icon icon={Camera} />}
            disabled={disabled}
            aria-describedby={error ? errorId : undefined}
            onClick={() => input.current?.click()}
          >
            {shown ? words.change : words.add}
          </Button>
          {onSavePortrait && kind === "person" && (
            <Button
              variant="secondary"
              disabled={disabled}
              onClick={() => {
                setSaid("");
                setRound(round + 1);
                setOpen("portrait");
              }}
            >
              {drawn ? words.changePortrait : words.addPortrait}
            </Button>
          )}
          {onRemove && (shown || drawn) && (
            <Button
              variant="danger-quiet"
              disabled={disabled}
              onClick={() => {
                setOwn({ over: given });
                setError("");
                setSaid(drawn ? words.portraitWasRemoved : words.wasRemoved);
                onRemove();
                button.current?.focus();
              }}
            >
              {drawn ? words.removePortrait : words.remove}
            </Button>
          )}
        </div>
      </div>
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
      <span role="status" className="sr-only">
        {error || said}
      </span>
      <Dialog open={open === "photo"} onOpenChange={(next) => setOpen(next ? "photo" : null)}>
        {chosen && (
          <Adjust
            key={chosen.url}
            chosen={chosen}
            kind={kind}
            pixels={pixels}
            onSave={save}
            onCancel={() => setOpen(null)}
          />
        )}
      </Dialog>
      <Dialog open={open === "portrait"} onOpenChange={(next) => setOpen(next ? "portrait" : null)}>
        <Draw
          key={round}
          start={wholeLook(look, name, gender)}
          name={name}
          onSave={saveLook}
          onCancel={() => setOpen(null)}
        />
      </Dialog>
    </div>
  );
}

function Draw({
  start,
  name,
  onSave,
  onCancel,
}: {
  start: Required<PortraitLook>;
  name: string;
  onSave: (look: Required<PortraitLook>) => Promise<void>;
  onCancel: () => void;
}): ReactElement {
  const words = useWords("photoEditor", photoEditorWords);
  const [look, setLook] = useState(start);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const save = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await onSave(look);
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };
  return (
    <DialogContent
      title={words.portraitTitle}
      footer={
        <>
          <Button variant="secondary" disabled={saving} onClick={onCancel}>
            {words.cancel}
          </Button>
          <Button loading={saving} onClick={save}>
            {words.savePortrait}
          </Button>
        </>
      }
    >
      <PortraitEditor name={name} value={look} onValueChange={setLook} disabled={saving} />
      {failed && (
        <div role="alert" className="mt-4">
          <ErrorText>{words.portraitNotSaved}</ErrorText>
        </div>
      )}
    </DialogContent>
  );
}

function Adjust({
  chosen,
  kind,
  pixels,
  onSave,
  onCancel,
}: {
  chosen: Chosen;
  kind: "person" | "thing";
  pixels: number;
  onSave: (photo: File) => Promise<void>;
  onCancel: () => void;
}): ReactElement {
  const words = useWords("photoEditor", photoEditorWords);
  const stage = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const helpId = useId();
  const [size, setSize] = useState<PhotoSize>({ width: 1, height: 1 });
  const [view, setView] = useState(START);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const change = (next: (now: PhotoView) => PhotoView) => {
    if (!saving) setView((now) => keepFilled(next(now), size));
  };
  const latest = useRef(change);
  latest.current = change;

  /** Where the pointer is, counted from the middle of the frame. */
  const spot = (event: { clientX: number; clientY: number }) => {
    const area = stage.current?.getBoundingClientRect() ?? new DOMRect();
    return {
      x: (event.clientX - area.left - area.width / 2) / FRAME,
      y: (event.clientY - area.top - area.height / 2) / FRAME,
    };
  };
  const find = useRef(spot);
  find.current = spot;

  // React listens to the wheel passively, so the window would scroll as well.
  useEffect(() => {
    const area = stage.current;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const { x, y } = find.current(event);
      const speed = event.ctrlKey ? 0.01 : 0.002;
      latest.current((now) => zoomAt(now, now.zoom * Math.exp(-event.deltaY * speed), x, y));
    };
    area?.addEventListener("wheel", onWheel, { passive: false });
    return () => area?.removeEventListener("wheel", onWheel);
  }, []);

  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(false);
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !holdPointer(event.currentTarget, event.pointerId)) return;
    if (fingers.current.size === 0) moved.current = false;
    else moved.current = true;
    fingers.current.set(event.pointerId, spot(event));
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const last = fingers.current.get(event.pointerId);
    if (!last) return;
    const here = spot(event);
    // A hand is never quite still, so a press may move a little.
    if (!moved.current && Math.hypot(here.x - last.x, here.y - last.y) * FRAME < 4) return;
    moved.current = true;
    const other = [...fingers.current].find(([id]) => id !== event.pointerId)?.[1];
    fingers.current.set(event.pointerId, here);
    if (!other)
      return change((now) => ({ ...now, x: now.x + here.x - last.x, y: now.y + here.y - last.y }));
    const before = Math.hypot(last.x - other.x, last.y - other.y);
    const after = Math.hypot(here.x - other.x, here.y - other.y);
    if (before > 0)
      change((now) =>
        zoomAt(now, (now.zoom * after) / before, (here.x + other.x) / 2, (here.y + other.y) / 2),
      );
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!fingers.current.delete(event.pointerId) || moved.current || event.type !== "pointerup")
      return;
    const { x, y } = spot(event);
    change((now) => ({ ...now, x: now.x - x, y: now.y - y }));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const way = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    }[event.key];
    if (way) change((now) => ({ ...now, x: now.x + (way[0] ?? 0), y: now.y + (way[1] ?? 0) }));
    else if (event.key === "+" || event.key === "=")
      change((now) => zoomAt(now, now.zoom + 0.1, 0, 0));
    else if (event.key === "-" || event.key === "_")
      change((now) => zoomAt(now, now.zoom - 0.1, 0, 0));
    else return;
    event.preventDefault();
  };

  const save = async () => {
    if (!photo.current) return;
    setSaving(true);
    setFailed(false);
    try {
      // A logo keeps its see-through parts, a photo becomes a small JPG.
      const type = chosen.file.type === "image/png" ? "image/png" : "image/jpeg";
      const blob = await cutOut(photo.current, view, pixels, type);
      const name = chosen.file.name.replace(/\.[^.]*$/, "") || "photo";
      await onSave(new File([blob], `${name}.${type === "image/png" ? "png" : "jpg"}`, { type }));
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  const picture = (frame: number) => {
    const scale = frame / Math.min(size.width, size.height);
    return {
      width: size.width * scale,
      height: size.height * scale,
      transform: `translate(-50%, -50%) translate(${view.x * frame}px, ${view.y * frame}px) rotate(${view.turn}deg) scale(${view.zoom})`,
    };
  };
  const corner = (frame: number) => (kind === "person" ? "50%" : frame / 8);

  return (
    <DialogContent
      title={words.title}
      size="sm"
      initialFocus={stage}
      footer={
        <>
          <Button variant="secondary" disabled={saving} onClick={onCancel}>
            {words.cancel}
          </Button>
          <Button loading={saving} onClick={save}>
            {words.save}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          {/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields */}
          <div
            ref={stage}
            role="group"
            aria-label={words.photo}
            aria-describedby={helpId}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: the photo itself moves with the arrow keys
            tabIndex={0}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative h-72 cursor-grab touch-none overflow-hidden rounded-container bg-photo-stage outline-none select-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <img
              ref={photo}
              src={chosen.url}
              alt=""
              draggable={false}
              onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) =>
                setSize({ width: naturalWidth, height: naturalHeight })
              }
              className="absolute top-1/2 left-1/2 max-w-none"
              style={picture(FRAME)}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 border-2 border-photo-frame shadow-[0_0_0_100vmax_var(--vera-photo-shade)]"
              style={{ width: FRAME, height: FRAME, borderRadius: corner(FRAME) }}
            />
          </div>
          <p id={helpId} className="type-helper-01 text-field-description">
            {words.help}
            <span className="sr-only"> {words.keys}</span>
          </p>
        </div>
        <div className="flex items-end gap-4">
          <Slider
            label={words.zoom}
            className="flex-1"
            min={1}
            max={MAX_ZOOM}
            step={0.01}
            value={view.zoom}
            format={{ style: "percent" }}
            disabled={saving}
            onValueChange={(zoom) => change((now) => zoomAt(now, zoom as number, 0, 0))}
          />
          <Button
            variant="secondary"
            startIcon={<Icon icon={ArrowClockwise} />}
            disabled={saving}
            onClick={() => change(turned)}
          >
            {words.rotate}
          </Button>
        </div>
        <div className="flex flex-col gap-2">
          <span className="type-label-01 text-field-label">{words.preview}</span>
          <div aria-hidden="true" className="flex items-center gap-3">
            {COPIES.map((copy) => (
              <span
                key={copy}
                className="relative shrink-0 overflow-hidden"
                style={{ width: copy, height: copy, borderRadius: corner(copy) }}
              >
                <img
                  src={chosen.url}
                  alt=""
                  className="absolute top-1/2 left-1/2 max-w-none"
                  style={picture(copy)}
                />
              </span>
            ))}
          </div>
        </div>
        {failed && (
          <div role="alert">
            <ErrorText>{words.notSaved}</ErrorText>
          </div>
        )}
      </div>
    </DialogContent>
  );
}
