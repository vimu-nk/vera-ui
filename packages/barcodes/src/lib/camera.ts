export type CameraProblem = "blocked" | "missing" | "busy" | "unsupported";

/** False when the page sits in a frame that may not use the camera, whatever people answer. */
const mayAsk = (): boolean =>
  (
    document as Document & { featurePolicy?: { allowsFeature: (name: string) => boolean } }
  ).featurePolicy?.allowsFeature("camera") ?? true;

/** Turns the browser's error names into the four things that people can do something about. */
export function problemOf(error: unknown): CameraProblem {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError")
    return mayAsk() ? "blocked" : "unsupported";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "missing";
  if (name === "NotReadableError" || name === "AbortError") return "busy";
  return "unsupported";
}

/** The camera on the back of a phone, or the one that people chose before. */
export async function openCamera(id: string | null): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("no camera here");
  const size = { width: { ideal: 1920 }, height: { ideal: 1080 } };
  const back = { ...size, facingMode: { ideal: "environment" } };
  if (!id) return navigator.mediaDevices.getUserMedia({ video: back });
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { ...size, deviceId: { exact: id } },
    });
  } catch (error) {
    // The chosen camera may be unplugged by now.
    if (problemOf(error) !== "missing") throw error;
    return navigator.mediaDevices.getUserMedia({ video: back });
  }
}

/** True when people allowed the camera before, so it can start without a question. */
export async function cameraAllowed(): Promise<boolean> {
  try {
    const answer = await navigator.permissions.query({ name: "camera" as PermissionName });
    return answer.state === "granted";
  } catch {
    // Some browsers cannot say. People then press the button once.
    return false;
  }
}

type Lamp = MediaTrackCapabilities & { torch?: boolean };

export const hasLamp = (track: MediaStreamTrack | undefined): boolean =>
  Boolean((track?.getCapabilities?.() as Lamp | undefined)?.torch);

export const setLamp = (track: MediaStreamTrack | undefined, on: boolean): Promise<void> =>
  track
    ? track.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] })
    : Promise.resolve();
