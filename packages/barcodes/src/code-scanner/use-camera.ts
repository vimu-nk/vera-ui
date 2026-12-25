import { useStored } from "@vera-ui/react/kit";
import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import {
  type CameraProblem,
  cameraAllowed,
  hasLamp,
  openCamera,
  problemOf,
  setLamp,
} from "../lib/camera";

export type CameraState = "checking" | "asleep" | "starting" | "live" | CameraProblem;

/** Runs the camera only while it is looked at: it goes off with the tab, and on again after. */
export function useCamera({
  video,
  source,
  active,
}: {
  video: RefObject<HTMLVideoElement | null>;
  source?: () => Promise<MediaStream>;
  active: boolean;
}) {
  // Until people press the button, or when the browser already has their yes.
  const [wanted, setWanted] = useState(Boolean(source));
  const [state, setState] = useState<CameraState>(source ? "starting" : "checking");
  const [seen, setSeen] = useState(true);
  const [camera, setCamera] = useStored<string | null>("vera-scanner-camera", null);
  const [cameras, setCameras] = useState<readonly string[]>([]);
  const [tries, setTries] = useState(0);
  const [lamp, setLampOn] = useState<boolean | null>(null);
  const track = useRef<MediaStreamTrack | undefined>(undefined);
  const open = useRef(source);
  useEffect(() => {
    open.current = source;
  });

  useEffect(() => {
    if (wanted) return;
    let gone = false;
    cameraAllowed().then((yes) => {
      if (gone) return;
      if (yes) setWanted(true);
      setState(yes ? "starting" : "asleep");
    });
    return () => {
      gone = true;
    };
  }, [wanted]);

  useEffect(() => {
    const look = () => setSeen(document.visibilityState === "visible");
    look();
    document.addEventListener("visibilitychange", look);
    return () => document.removeEventListener("visibilitychange", look);
  }, []);

  const run = wanted && active && seen;
  // biome-ignore lint/correctness/useExhaustiveDependencies: another try opens the camera again
  useEffect(() => {
    if (!run) return;
    let gone = false;
    let stream: MediaStream | undefined;
    const off = () => {
      for (const each of stream?.getTracks() ?? []) each.stop();
    };
    setState("starting");
    (async () => {
      try {
        stream = await (open.current?.() ?? openCamera(camera));
        const picture = video.current;
        if (gone || !picture) return off();
        [track.current] = stream.getVideoTracks();
        // Unplugged, or taken by another app.
        track.current?.addEventListener("ended", () => !gone && setState("busy"));
        picture.srcObject = stream;
        await picture.play();
        if (gone) return;
        setLampOn(hasLamp(track.current) ? false : null);
        setState("live");
        if (open.current) return;
        const all = await navigator.mediaDevices.enumerateDevices();
        if (!gone)
          setCameras(all.flatMap((each) => (each.kind === "videoinput" ? [each.deviceId] : [])));
      } catch (error) {
        off();
        if (!gone) setState(problemOf(error));
      }
    })();
    return () => {
      gone = true;
      off();
    };
  }, [run, camera, video, tries]);

  const start = useCallback(() => {
    setState("starting");
    setWanted(true);
    // A second press after a problem starts from the beginning.
    setTries((before) => before + 1);
  }, []);
  return {
    state,
    start,
    lamp,
    toggleLamp: () => {
      const next = !lamp;
      setLamp(track.current, next).then(
        () => setLampOn(next),
        () => setLampOn(null),
      );
    },
    nextCamera:
      cameras.length > 1
        ? () => {
            const now = track.current?.getSettings().deviceId ?? "";
            setCamera(cameras[(cameras.indexOf(now) + 1) % cameras.length] ?? null);
          }
        : undefined,
  };
}
