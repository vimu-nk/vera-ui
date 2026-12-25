import {
  ArrowsClockwise,
  Camera,
  CameraSlash,
  CheckCircle,
  Flashlight,
  ImageSquare,
  SpeakerHigh,
  SpeakerSlash,
  Warning,
  XCircle,
} from "@phosphor-icons/react";
import {
  announce,
  Button,
  Icon,
  IconButton,
  type IconComponent,
  Spinner,
  TextInput,
} from "@vera-ui/react";
import { cn, hint, useStored } from "@vera-ui/react/kit";
import {
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { type CodeKind, kindNames } from "../lib/kinds";
import { type FoundCode, loadReader, type Point, type ScannedCode, scanned } from "../lib/reader";
import { signal } from "../lib/signal";
import { judgeScan, type OnScan, type ScanVerdict, type VerdictTone } from "../lib/verdict";
import { Frame } from "./frame";
import { type CameraState, useCamera } from "./use-camera";

export interface CodeScannerProps {
  /** Names the scanner, in Title Case: "Scan the Boxes". */
  label: string;
  /**
   * Gets each code once. Give back `{ tone, message }`, or a promise of it, and people see the
   * answer on the picture: "Drill Bits, 2 of 4".
   */
  onScan: OnScan;
  /** Only these kinds. Fewer kinds are read faster, and nothing else gets in. @default all */
  kinds?: readonly CodeKind[];
  /** Stops at the first code, with a button to scan again. By default it goes on. */
  once?: boolean;
  /** People can type the code when it is torn, or when there is no camera. @default true */
  typed?: boolean;
  /** People can read a code from a picture on their device. @default true */
  photo?: boolean;
  /** Turns the camera off, for example while a dialog lies over the page. */
  paused?: boolean;
  /** Another picture instead of the device's own camera, such as a fixed camera at a gate. */
  source?: () => Promise<MediaStream>;
  className?: string;
}

const TONES: Record<VerdictTone, { icon: IconComponent; color: string }> = {
  good: { icon: CheckCircle, color: "text-scanner-good" },
  warn: { icon: Warning, color: "text-scanner-warn" },
  bad: { icon: XCircle, color: "text-scanner-bad" },
};

/** The same code counts again after it was out of the picture for this long. */
const AWAY = 1200;
/** Without a code for this long, the camera goes off to save the battery. */
const RESTING = 120_000;
const LONGEST = 1000;

/**
 * Reads codes with the camera. The frame springs onto the code that it reads and says what the app
 * makes of it. The pictures stay on the device. When there is no camera, or the code is torn,
 * people type it or pick a photo.
 */
export function CodeScanner({
  label,
  onScan,
  kinds,
  once = false,
  typed = true,
  photo = true,
  paused = false,
  source,
  className,
}: CodeScannerProps): ReactElement {
  const video = useRef<HTMLVideoElement>(null);
  const still = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shade = useRef<SVGPathElement>(null);
  const lines = useRef<SVGPathElement>(null);
  const frame = useRef<Frame | null>(null);
  const files = useRef<HTMLInputElement>(null);

  const [held, setHeld] = useState<"code" | "photo" | null>(null);
  const [resting, setResting] = useState(false);
  const [verdict, setVerdict] = useState<(ScanVerdict & { kind?: CodeKind; id: number }) | null>(
    null,
  );
  const [waiting, setWaiting] = useState(false);
  const [slow, setSlow] = useState(false);
  const [reader, setReader] = useState<"loading" | "ready" | "failed">("loading");
  const [sound, setSound] = useStored("vera-scanner-sound", false);
  const [text, setText] = useState("");

  const camera = useCamera({ video, source, active: !paused && !held && !resting });
  const live = camera.state === "live" && !held && !resting && !paused;

  const load = useCallback(() => {
    setReader("loading");
    loadReader().then(
      () => setReader("ready"),
      () => setReader("failed"),
    );
  }, []);
  useEffect(load, [load]);

  useLayoutEffect(() => {
    if (!stage.current || !shade.current || !lines.current) return;
    const drawn = new Frame(shade.current, lines.current);
    frame.current = drawn;
    const watch = new ResizeObserver(([entry]) => {
      if (entry) drawn.resize(entry.contentRect.width, entry.contentRect.height);
    });
    watch.observe(stage.current);
    return () => {
      watch.disconnect();
      drawn.stop();
      frame.current = null;
    };
  }, []);

  const take = async (code: ScannedCode): Promise<ScanVerdict> => {
    const late = setTimeout(() => setWaiting(true), 250);
    const answer = await judgeScan(code, onScan);
    clearTimeout(late);
    setWaiting(false);
    setSlow(false);
    setVerdict((before) => ({ ...answer, kind: code.kind, id: (before?.id ?? 0) + 1 }));
    announce(answer.message, answer.tone === "bad" ? "assertive" : "polite");
    if (sound) signal(answer.tone);
    return answer;
  };
  const takeSeen = useEffectEvent(take);

  // Looks at what people see on screen, about ten times a second.
  const kindsKey = kinds?.join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: the names of the kinds stand for them
  useEffect(() => {
    if (!live || reader !== "ready") return;
    let gone = false;
    let timer: ReturnType<typeof setTimeout>;
    let last: { value: string; at: number } | null = null;
    let lastAny = performance.now();
    const look = async () => {
      const picture = video.current;
      const canvas = still.current;
      const box = stage.current;
      const paint = canvas?.getContext("2d", { willReadFrequently: true });
      if (gone || !picture || !canvas || !box || !paint) return;
      const { clientWidth: width, clientHeight: height } = box;
      if (picture.videoWidth > 0 && width > 0) {
        const scale = Math.max(width / picture.videoWidth, height / picture.videoHeight);
        const seenWide = width / scale;
        const seenTall = height / scale;
        const shrink = Math.min(1, LONGEST / Math.max(seenWide, seenTall));
        canvas.width = Math.round(seenWide * shrink);
        canvas.height = Math.round(seenTall * shrink);
        paint.drawImage(
          picture,
          (picture.videoWidth - seenWide) / 2,
          (picture.videoHeight - seenTall) / 2,
          seenWide,
          seenTall,
          0,
          0,
          canvas.width,
          canvas.height,
        );
        const read = await loadReader();
        const codes = await read(paint.getImageData(0, 0, canvas.width, canvas.height), kinds);
        if (gone) return;
        const now = performance.now();
        const code = nearest(codes, canvas.width, canvas.height);
        if (code) {
          const toStage = width / canvas.width;
          frame.current?.aim(code.corners.map(({ x, y }) => ({ x: x * toStage, y: y * toStage })));
          lastAny = now;
          const again = last?.value === code.value && now - last.at < AWAY;
          last = { value: code.value, at: now };
          if (!again) {
            const answer = await takeSeen(scanned(code.value, "camera", code.kind));
            if (gone) return;
            last.at = performance.now();
            if (once && answer.tone !== "bad") return setHeld("code");
          }
        } else if (now - lastAny > 450) {
          frame.current?.rest();
          if (now - lastAny > 7000) setSlow(true);
          if (now - lastAny > RESTING) return setResting(true);
        }
      }
      timer = setTimeout(look, 90);
    };
    look();
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [live, reader, kindsKey, once]);

  // The answer stays long enough to read, then the hint comes back.
  useEffect(() => {
    if (!verdict || held) return;
    const timer = setTimeout(() => setVerdict(null), 5000);
    return () => clearTimeout(timer);
  }, [verdict, held]);

  const again = () => {
    setHeld(null);
    setVerdict(null);
    setResting(false);
    setSlow(false);
    frame.current?.rest();
  };

  const readPhoto = async (file: File) => {
    const canvas = still.current;
    const box = stage.current;
    const paint = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !box || !paint) return;
    setHeld("photo");
    setVerdict(null);
    setWaiting(true);
    frame.current?.rest();
    try {
      const [bitmap, read] = await Promise.all([createImageBitmap(file), loadReader()]);
      // The photo is shown whole. It is read in more detail than the screen has.
      const fit = Math.min(box.clientWidth / bitmap.width, box.clientHeight / bitmap.height);
      const sharp = Math.min(1 / fit, 1800 / Math.max(box.clientWidth, box.clientHeight));
      const more = Math.max(1, sharp);
      canvas.width = Math.round(box.clientWidth * more);
      canvas.height = Math.round(box.clientHeight * more);
      paint.fillStyle = "#fff";
      const wide = bitmap.width * fit * more;
      const tall = bitmap.height * fit * more;
      const left = (canvas.width - wide) / 2;
      const top = (canvas.height - tall) / 2;
      paint.fillRect(left, top, wide, tall);
      paint.drawImage(bitmap, left, top, wide, tall);
      const codes = await read(paint.getImageData(0, 0, canvas.width, canvas.height), kinds);
      const code = nearest(codes, canvas.width, canvas.height);
      setWaiting(false);
      if (code) {
        frame.current?.aim(code.corners.map(({ x, y }) => ({ x: x / more, y: y / more })));
        await take(scanned(code.value, "photo", code.kind));
        return;
      }
      say("No code found in this photo. Try one that is closer and sharp.");
    } catch {
      say("This photo could not be opened. Try a JPG or PNG.");
    }
  };
  const say = (message: string) => {
    setWaiting(false);
    setVerdict((before) => ({ tone: "warn", message, id: (before?.id ?? 0) + 1 }));
    announce(message);
  };

  const enter = async () => {
    const value = text.trim();
    if (!value) return;
    setText("");
    const answer = await take(scanned(value, "typed"));
    // A code that was turned down comes back, so people can correct it.
    if (answer.tone === "bad") setText((now) => now || value);
    else if (once) setHeld("code");
  };

  const cover = held ? null : coverOf(camera.state, reader, resting);
  const showVideo = !held && !cover;
  return (
    <section aria-label={label} className={cn("@container flex w-full flex-col gap-3", className)}>
      <div
        ref={stage}
        className={cn(
          "relative isolate w-full overflow-hidden rounded-container bg-scanner-stage text-scanner-text",
          // Without a picture there is nothing to keep room for.
          !cover?.icon && "aspect-[4/3] max-h-[70dvh] @max-md:aspect-square",
        )}
      >
        <video
          ref={video}
          muted
          playsInline
          className={cn("absolute inset-0 size-full object-cover", !showVideo && "invisible")}
        />
        <canvas ref={still} className={cn("absolute inset-0 size-full", !held && "invisible")} />
        <svg
          aria-hidden="true"
          className={cn(
            "absolute inset-0 size-full transition-opacity duration-moderate-01",
            cover || (held && !verdict?.kind) ? "opacity-0" : "opacity-100",
          )}
        >
          <path ref={shade} fillRule="evenodd" className="fill-scanner-shade" />
          <path
            ref={lines}
            fill="none"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn(
              "transition-[stroke] duration-fast-02",
              !verdict && "stroke-scanner-frame",
              verdict?.tone === "good" && "stroke-scanner-good",
              verdict?.tone === "warn" && "stroke-scanner-warn",
              verdict?.tone === "bad" && "stroke-scanner-bad",
            )}
          />
        </svg>

        {cover && (
          <div
            className={cn(
              "grid place-items-center p-6",
              cover.icon ? "relative pb-16" : "absolute inset-0",
            )}
          >
            <div className="flex max-w-xs animate-enter flex-col items-center text-center reduced-motion:animate-none">
              {cover.icon ? (
                <Icon icon={cover.icon} size="xl" className="text-scanner-muted" />
              ) : (
                <Spinner size="lg" className="text-scanner-text" />
              )}
              <p className="mt-3 mb-0 type-heading-01">{cover.title}</p>
              {cover.text && (
                <p className="mt-1 mb-0 type-body-01 text-scanner-muted">{cover.text}</p>
              )}
              {cover.action && (
                <Button
                  className="mt-4"
                  onClick={() => {
                    if (reader === "failed") load();
                    else if (resting) again();
                    else camera.start();
                  }}
                >
                  {cover.action}
                </Button>
              )}
            </div>
          </div>
        )}

        {(!cover || verdict || waiting) && (
          <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-center gap-2">
            <Answer
              key={waiting ? "waiting" : (verdict?.id ?? (slow ? "slow" : "hint"))}
              verdict={waiting ? null : verdict}
            >
              {waiting
                ? "Checking…"
                : slow
                  ? "Nothing yet. Move closer, or look for more light."
                  : "Point the camera at a code"}
            </Answer>
            {held && !waiting && (
              <Button size="sm" startIcon={<Icon icon={ArrowsClockwise} />} onClick={again}>
                Scan Again
              </Button>
            )}
          </div>
        )}
        {showVideo && (
          <div className="absolute top-3 right-3 flex gap-2">
            {camera.lamp !== null && (
              <RoundButton
                icon={Flashlight}
                label="Light"
                pressed={camera.lamp}
                onClick={camera.toggleLamp}
              />
            )}
            {camera.nextCamera && (
              <RoundButton
                icon={ArrowsClockwise}
                label="Switch Camera"
                onClick={camera.nextCamera}
              />
            )}
            <RoundButton
              icon={sound ? SpeakerHigh : SpeakerSlash}
              label="Sound"
              pressed={sound}
              onClick={() => {
                setSound(!sound);
                if (!sound) signal("good");
              }}
            />
          </div>
        )}
      </div>
      {(typed || photo) && (
        <div className="flex items-center gap-2">
          {typed && (
            <>
              <TextInput
                aria-label="Type the Code"
                placeholder="Or type the code"
                value={text}
                onChange={(event) => setText(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  // A scanner may stand inside a form, which must not be sent by this.
                  event.preventDefault();
                  enter();
                }}
                autoCapitalize="characters"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="done"
                inputClassName="font-mono placeholder:font-sans"
                className="min-w-0 flex-1"
              />
              <Button variant="secondary" disabled={!text.trim()} onClick={enter}>
                {once ? "Use Code" : "Add Code"}
              </Button>
            </>
          )}
          {photo && (
            <>
              <input
                ref={files}
                type="file"
                accept="image/*"
                hidden
                aria-label="Photo of a Code"
                onChange={(event) => {
                  const [file] = event.currentTarget.files ?? [];
                  // The same photo can be picked twice.
                  event.currentTarget.value = "";
                  if (file) readPhoto(file);
                }}
              />
              {typed ? (
                <IconButton
                  variant="secondary"
                  icon={ImageSquare}
                  label="Read From a Photo"
                  onClick={() => files.current?.click()}
                />
              ) : (
                <Button
                  variant="secondary"
                  startIcon={<Icon icon={ImageSquare} />}
                  onClick={() => files.current?.click()}
                >
                  Read From a Photo
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}

/** With several codes in the picture, people mean the one in the middle. */
function nearest(codes: readonly FoundCode[], width: number, height: number): FoundCode | null {
  const far = ({ corners }: FoundCode) => {
    const middle = corners.reduce(
      (sum: Point, { x, y }) => ({ x: sum.x + x / 4, y: sum.y + y / 4 }),
      { x: 0, y: 0 },
    );
    return Math.hypot(middle.x - width / 2, middle.y - height / 2);
  };
  return codes.reduce<FoundCode | null>(
    (best, each) => (best && far(best) <= far(each) ? best : each),
    null,
  );
}

interface Cover {
  icon?: IconComponent;
  title: string;
  text?: string;
  action?: string;
}

/** What stands in place of the picture, and always a way on. */
function coverOf(
  state: CameraState,
  reader: "loading" | "ready" | "failed",
  resting: boolean,
): Cover | null {
  if (state === "checking") return { title: "Looking for the Camera" };
  if (state === "asleep")
    return {
      icon: Camera,
      title: "Scan With the Camera",
      text: "Your browser asks you first. The picture stays on this device.",
      action: "Turn On Camera",
    };
  if (state === "blocked")
    return {
      icon: CameraSlash,
      title: "The Camera Is Blocked",
      text: "Allow it for this site in your browser, from the icon beside the address. Then try again.",
      action: "Try Again",
    };
  if (state === "missing")
    return {
      icon: CameraSlash,
      title: "No Camera Found",
      text: "Plug one in and try again, or type the code below.",
      action: "Try Again",
    };
  if (state === "busy")
    return {
      icon: CameraSlash,
      title: "The Camera Is in Use",
      text: "Another app is using it. Close that app, then try again.",
      action: "Try Again",
    };
  if (state === "unsupported")
    return {
      icon: CameraSlash,
      title: "No Camera Here",
      text: "This page cannot use a camera. Type the code below, or read it from a photo.",
    };
  if (reader === "failed")
    return {
      icon: Warning,
      title: "The Scanner Did Not Load",
      text: "Check your connection and try again, or type the code below.",
      action: "Try Again",
    };
  if (resting)
    return {
      icon: Camera,
      title: "The Camera Is Resting",
      text: "It went off to save your battery.",
      action: "Scan Again",
    };
  if (state === "starting" || reader === "loading") return { title: "Starting the Camera" };
  return null;
}

function Answer({
  verdict,
  children,
}: {
  verdict: (ScanVerdict & { kind?: CodeKind }) | null;
  children: ReactNode;
}): ReactElement {
  const tone = verdict && TONES[verdict.tone];
  return (
    <p
      aria-hidden="true"
      className="m-0 flex max-w-full animate-pop items-center gap-2 rounded-[1.125rem] bg-scanner-chip px-3 py-1.5 type-body-compact-01 backdrop-blur-sm reduced-motion:animate-none"
    >
      {tone && (
        <Icon icon={tone.icon} weight="fill" size="md" className={cn("shrink-0", tone.color)} />
      )}
      <span className={cn("min-w-0 break-words", verdict && "font-medium")}>
        {verdict ? verdict.message : children}
      </span>
      {verdict?.kind && (
        <span className="shrink-0 type-helper-01 text-scanner-muted">
          {kindNames[verdict.kind]}
        </span>
      )}
    </p>
  );
}

function RoundButton({
  icon,
  label,
  pressed,
  onClick,
}: {
  icon: IconComponent;
  label: string;
  pressed?: boolean;
  onClick: () => void;
}): ReactElement {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      {...hint(label)}
      className={cn(
        "grid size-10 cursor-pointer place-items-center rounded-full bg-scanner-chip text-scanner-text backdrop-blur-sm transition-colors duration-fast-02",
        "hover:bg-scanner-stage aria-pressed:bg-scanner-text aria-pressed:text-scanner-stage",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-scanner-text",
      )}
    >
      <Icon icon={icon} size="md" weight={pressed ? "fill" : "regular"} />
    </button>
  );
}
