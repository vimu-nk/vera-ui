import type { Map as Engine } from "maplibre-gl";
import { type ReactElement, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Camera, type Size, toLngLat } from "../camera";
import type { StreetDetail, StreetSource } from "../settings";
import { drawSign } from "./signs";
import { loadFonts, readColors, readFonts, streetStyle } from "./style";

/** How long a map service may take before people get the plain map with a word about it. */
const PATIENCE = 10_000;

/**
 * Streets from a map service, in the colors of the app. The engine only draws: moving, zooming
 * and everything on the map is the same as on the plain one.
 */
export function StreetBase({
  source,
  hide,
  language,
  camera,
  size,
  onReady,
  onFail,
}: {
  source: StreetSource;
  hide?: readonly StreetDetail[];
  language?: string;
  camera: Camera;
  size: Size;
  onReady: () => void;
  onFail: () => void;
}): ReactElement {
  const box = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const now = useRef(camera);
  now.current = camera;
  const tell = useRef({ onReady, onFail });
  tell.current = { onReady, onFail };
  const [ready, setReady] = useState(false);
  const look = useRef({ source, hide, language });
  look.current = { source, hide, language };
  const paintNow = useRef<() => void>(undefined);
  // Apps write the service in place, so the same one arrives as a new object all the time.
  const service = JSON.stringify(source);

  // biome-ignore lint/correctness/useExhaustiveDependencies: only another service needs a new engine
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let here = true;
    let made: Engine | undefined;
    let drawn = false;
    const fail = () => {
      if (here && !drawn) tell.current.onFail();
    };
    const late = setTimeout(fail, PATIENCE);
    const { source } = look.current;
    const style = () => streetStyle(source, readColors(el), readFonts(el), look.current);
    const paint = () => {
      made?.setStyle(style());
    };
    paintNow.current = paint;
    const themes = new MutationObserver(paint);
    const system = matchMedia("(prefers-color-scheme: dark)");
    Promise.all([import("maplibre-gl"), loadFonts(el)]).then(([library]) => {
      if (!here) return;
      if (source.worker) library.setWorkerUrl(source.worker);
      try {
        made = new library.Map({
          container: el,
          style: style(),
          center: toLngLat(now.current.x, now.current.y) as [number, number],
          zoom: now.current.zoom,
          interactive: false,
          attributionControl: false,
          fadeDuration: 150,
        });
      } catch {
        // No WebGL on this device.
        fail();
        return;
      }
      engine.current = made;
      made.setMissingStyleImageResolver((name) => {
        const sign = drawSign(name);
        if (sign && !made?.hasImage(name)) made?.addImage(name, ...sign);
      });
      made.on("error", (event) => {
        const { error } = event as unknown as { error?: { status?: number } };
        // A tile that is not there is only an empty spot, such as the open sea.
        if (error?.status !== 404) fail();
      });
      // The engine also calls itself idle when the service never answered.
      let answered = false;
      made.on("sourcedata", (event) => {
        if (event.sourceDataType === "metadata") answered = true;
      });
      made.on("idle", () => {
        if (drawn || !answered || !made?.isSourceLoaded("streets")) return;
        drawn = true;
        clearTimeout(late);
        if (!here) return;
        setReady(true);
        tell.current.onReady();
      });
      for (let up: Element | null = el; up; up = up.parentElement)
        if (up === document.documentElement || up.hasAttribute("data-theme"))
          themes.observe(up, {
            attributes: true,
            attributeFilter: ["data-theme", "class", "style"],
          });
      system.addEventListener("change", paint);
    }, fail);
    return () => {
      here = false;
      clearTimeout(late);
      themes.disconnect();
      system.removeEventListener("change", paint);
      engine.current = null;
      made?.remove();
    };
  }, [service]);

  const shown = `${hide} ${language}`;
  // biome-ignore lint/correctness/useExhaustiveDependencies: another look is painted on the same map
  useEffect(() => {
    paintNow.current?.();
  }, [shown]);

  useLayoutEffect(() => {
    engine.current?.jumpTo({
      center: toLngLat(camera.x, camera.y) as [number, number],
      zoom: camera.zoom,
    });
  }, [camera]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the engine measures its box again
  useLayoutEffect(() => {
    engine.current?.resize();
  }, [size.width, size.height]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 transition-opacity duration-slow-01"
      style={{ opacity: ready ? 1 : 0 }}
    >
      {/* The engine sets its own position on its box, so the size comes from the one around it. */}
      <div ref={box} className="size-full overflow-hidden [&_canvas]:absolute [&_canvas]:inset-0" />
    </div>
  );
}
