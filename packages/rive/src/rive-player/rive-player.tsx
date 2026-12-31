import { FilmSlate, Pause, Play } from "@phosphor-icons/react";
import type { EventType, Rive } from "@rive-app/canvas-lite";
import { Icon, IconButton, Skeleton } from "@vera-ui/react";
import { cn, prefersReducedMotion, useWords } from "@vera-ui/react/kit";
import {
  type ReactElement,
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { readColor, watchTheme } from "../lib/color";
import { loadEngine } from "../lib/engine";
import { riveWords } from "../words";

export interface RiveHandle {
  /** Starts it, or goes on. */
  play: () => void;
  /** Stops it where it is. */
  pause: () => void;
  /** Sets off a trigger in the file, such as "celebrate". */
  fire: (trigger: string) => void;
  /** Rive's own player, for anything that is not here. It is null until the file has loaded. */
  rive: () => Rive | null;
}

export interface RivePlayerProps {
  /** The address of the .riv file. */
  src: string;
  /** What it shows, for people who can't see it. Leave it out when it is only decoration. */
  label?: string;
  /** Which drawing in the file. The first one by default. */
  artboard?: string;
  /** Which state machine plays. The first one by default. */
  stateMachine?: string;
  /** Plays a single timeline instead of a state machine. */
  animation?: string;
  /**
   * Your colors for the file's own color properties: `{ background: "layer-01" }`. Use a Vera
   * color name or any CSS color. They follow the light and dark theme.
   */
  colors?: Readonly<Record<string, string>>;
  /** Numbers, words and switches in the file: `{ progress: 40, name: "Alice" }`. */
  values?: Readonly<Record<string, number | string | boolean>>;
  /**
   * A still picture. It shows until the file has loaded, if it does not load, and for people who
   * want less motion. Without it they see the first frame.
   */
  poster?: ReactNode;
  /** Width over height, so the page does not jump while the file loads. @default 1 */
  ratio?: number;
  /** Fills the box and cuts off the edges, instead of showing the whole drawing. @default "contain" */
  fit?: "contain" | "cover";
  /** Waits for Play instead of starting by itself. @default false */
  paused?: boolean;
  /**
   * People must be able to stop motion that goes on. `auto` shows the button when it still moves
   * after four seconds. @default "auto"
   */
  pauseButton?: "auto" | "always" | "never";
  /** Lets the file react to the mouse and to touch. Offer the same with real buttons too. */
  interactive?: boolean;
  /** Called when the file has loaded and can play. */
  onReady?: () => void;
  ref?: Ref<RiveHandle>;
  className?: string;
}

/**
 * Plays an animation made in Rive. It loads when it comes near the screen, rests while nobody can
 * see it, follows your theme, and stays still for people who want less motion.
 */
export function RivePlayer({
  src,
  label,
  artboard,
  stateMachine,
  animation,
  colors,
  values,
  poster,
  ratio = 1,
  fit = "contain",
  paused = false,
  pauseButton = "auto",
  interactive = false,
  onReady,
  ref,
  className,
}: RivePlayerProps): ReactElement {
  const words = useWords("rive", riveWords);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<Rive | null>(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  /** What the person or the app chose. Null follows the settings. */
  const [chosen, setChosen] = useState<boolean | null>(null);
  const [calm, setCalm] = useState(false);
  const [copes, setCopes] = useState(false);
  const [long, setLong] = useState(false);
  const latest = useRef({ colors, values, onReady });
  latest.current = { colors, values, onReady };

  const playing = chosen ?? (!paused && (!calm || copes));
  const moving = useRef(false);
  moving.current = playing && seen;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setCalm(prefersReducedMotion(el));
    read();
    const system = matchMedia("(prefers-reduced-motion: reduce)");
    system.addEventListener("change", read);
    const switches = new MutationObserver(read);
    switches.observe(document.documentElement, { attributeFilter: ["data-motion"] });
    const close = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), {
      rootMargin: "300px",
    });
    const there = new IntersectionObserver(([entry]) => setSeen(entry?.isIntersecting ?? false));
    close.observe(el);
    there.observe(el);
    return () => {
      system.removeEventListener("change", read);
      switches.disconnect();
      close.disconnect();
      there.disconnect();
    };
  }, []);

  useEffect(() => {
    const drawOn = canvas.current;
    if (!near || !drawOn) return;
    let here = true;
    let made: Rive | undefined;
    setState("loading");
    setLong(false);
    loadEngine()
      .then(({ Rive: Player, Layout, Fit, Alignment }) => {
        if (!here) return;
        made = new Player({
          canvas: drawOn,
          src,
          artboard,
          ...(animation ? { animations: animation } : stateMachine && { stateMachine }),
          autoplay: false,
          layout: new Layout({
            fit: fit === "cover" ? Fit.Cover : Fit.Contain,
            alignment: Alignment.Center,
          }),
          enableRiveAssetCDN: false,
          enableSettling: true,
          isTouchScrollEnabled: true,
          shouldDisableGamepad: true,
          shouldDisableRiveListeners: !interactive,
          onLoad: () => {
            if (!here || !made) return;
            const machine = made.stateMachineNames[0];
            // The file's own behavior, where the app named nothing.
            if (!animation && !stateMachine && machine)
              made.reset({ artboard, stateMachine: machine, autoplay: false });
            if (made.viewModelCount > 0) {
              const data = made.defaultViewModel()?.defaultInstance();
              if (data) made.bindViewModelInstance(data);
            }
            player.current = made;
            made.resizeDrawingSurfaceToCanvas();
            setCopes(Boolean(made.viewModelInstance?.boolean("reducedMotion")));
            setState("ready");
            latest.current.onReady?.();
          },
          onLoadError: () => here && setState("failed"),
        });
      })
      .catch(() => here && setState("failed"));
    return () => {
      here = false;
      player.current = null;
      made?.cleanup();
    };
  }, [near, src, artboard, stateMachine, animation, fit, interactive]);

  // Colors and values, again when the theme changes.
  const given = JSON.stringify([colors, values]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `given` stands for both objects
  useEffect(() => {
    const el = box.current;
    const rive = player.current;
    if (state !== "ready" || !el || !rive) return;
    const data = rive.viewModelInstance;
    const paint = () => {
      for (const [name, color] of Object.entries(latest.current.colors ?? {})) {
        const known = readColor(el, color);
        const spot = data?.color(name);
        if (spot && known) spot.rgba(...known);
      }
      show(rive, moving);
    };
    const inputs = rive.stateMachineNames.flatMap((name) => rive.stateMachineInputs(name) ?? []);
    for (const [name, value] of Object.entries(latest.current.values ?? {})) {
      const spot =
        typeof value === "number"
          ? data?.number(name)
          : typeof value === "boolean"
            ? data?.boolean(name)
            : data?.string(name);
      if (spot) spot.value = value as never;
      else for (const input of inputs) if (input.name === name) input.value = value as never;
    }
    const less = data?.boolean("reducedMotion");
    if (less) less.value = calm;
    paint();
    return watchTheme(el, () => requestAnimationFrame(paint));
  }, [state, given, calm]);

  useEffect(() => {
    const rive = player.current;
    if (state !== "ready" || !rive) return;
    if (playing && seen) rive.play();
    else rive.pause();
  }, [state, playing, seen]);

  // Motion that has not come to rest by itself needs a way to stop it.
  useEffect(() => {
    if (state !== "ready" || !playing || !seen || pauseButton !== "auto" || long) return;
    const timer = setInterval(() => {
      if (player.current?.isPlaying && !player.current.isSettled) setLong(true);
    }, 4000);
    return () => clearInterval(timer);
  }, [state, playing, seen, pauseButton, long]);

  useEffect(() => {
    const el = box.current;
    if (!el || state !== "ready") return;
    const sizes = new ResizeObserver(() => {
      const rive = player.current;
      rive?.resizeDrawingSurfaceToCanvas();
      if (rive) show(rive, moving);
    });
    sizes.observe(el);
    return () => sizes.disconnect();
  }, [state]);

  useImperativeHandle(ref, () => ({
    play: () => setChosen(true),
    pause: () => setChosen(false),
    fire: (name) => {
      const rive = player.current;
      if (!rive) return;
      const trigger = rive.viewModelInstance?.trigger(name);
      if (trigger) trigger.trigger();
      else
        for (const machine of rive.stateMachineNames)
          for (const input of rive.stateMachineInputs(machine) ?? [])
            if (input.name === name) input.fire();
    },
    rive: () => player.current,
  }));

  const stillShown = Boolean(poster) && (state !== "ready" || (calm && !copes && chosen === null));
  const button =
    state === "ready" &&
    pauseButton !== "never" &&
    (pauseButton === "always" || long || chosen !== null || !playing);
  return (
    <div
      ref={box}
      data-state={state}
      className={cn("group/rive relative w-full overflow-hidden", className)}
      style={{ aspectRatio: ratio }}
    >
      <canvas
        ref={canvas}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={cn(
          "absolute inset-0 size-full transition-opacity duration-moderate-02",
          (state !== "ready" || stillShown) && "opacity-0",
        )}
      />
      {state === "loading" && !poster && <Skeleton className="absolute inset-0 size-full" />}
      {poster && (
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 flex items-center justify-center transition-opacity duration-moderate-02 [&>*]:size-full [&>*]:object-contain",
            !stillShown && "opacity-0",
          )}
        >
          {poster}
        </div>
      )}
      {state === "failed" && !poster && (
        <p className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-container bg-layer-sunken p-4 text-center type-body-compact-01 text-text-secondary">
          <Icon icon={FilmSlate} size={24} />
          {words.failed}
        </p>
      )}
      {button && (
        <span className="absolute end-2 bottom-2 animate-enter rounded-control border border-popover-border bg-layer-overlay shadow-raised reduced-motion:animate-none">
          <IconButton
            size="sm"
            icon={playing ? Pause : Play}
            label={playing ? words.pause(label) : words.play(label)}
            onClick={() => setChosen(!playing)}
          />
        </span>
      )}
    </div>
  );
}

/**
 * Draws one frame while the animation rests, for a new color, value or size. Rive takes in new
 * values only while it plays, so it plays for a single frame.
 */
function show(rive: Rive, playing: { readonly current: boolean }) {
  if (rive.isPlaying) return;
  const once = () => {
    rive.off("advance" as EventType, once);
    if (!playing.current) rive.pause();
  };
  rive.on("advance" as EventType, once);
  rive.play();
}
