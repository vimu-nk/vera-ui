import { type ReactElement, useEffect, useRef, useState } from "react";
import { AlertDialog, AlertDialogContent } from "../alert-dialog/alert-dialog";
import { announce } from "../live-announcer/live-announcer";

export interface SessionTimeoutWarningProps {
  /** When the session ends if nothing happens: a Date or a timestamp in milliseconds. */
  expiresAt: Date | number;
  /**
   * Seconds of warning before the end. WCAG 2.2.1 asks for at least 20; two minutes gives
   * people time to come back to their desk. @default 120
   */
  warnBefore?: number;
  /** Extends the session. Return a promise to show a spinner; then pass the new `expiresAt`. */
  onStaySignedIn: () => unknown;
  /** The person chose to sign out now. */
  onSignOut: () => void;
  /** Time ran out: sign the person out and say why on the sign-in page. */
  onTimeout: () => void;
}

const toMs = (value: Date | number) => (typeof value === "number" ? value : value.getTime());

function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function spoken(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  if (s >= 60) {
    const minutes = Math.round(s / 60);
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  }
  return `${s} seconds`;
}

/**
 * Warns before signing someone out for inactivity, with a live countdown and Stay Signed In.
 * Escape counts as being there, so it keeps the session too. Screen readers hear the time
 * left once a minute and at 20 seconds, not every second.
 */
export function SessionTimeoutWarning({
  expiresAt,
  warnBefore = 120,
  onStaySignedIn,
  onSignOut,
  onTimeout,
}: SessionTimeoutWarningProps): ReactElement {
  const end = toMs(expiresAt);
  const [now, setNow] = useState(() => Date.now());
  const [handled, setHandled] = useState<number | null>(null);
  const timedOut = useRef<number | null>(null);
  const lastSpoken = useRef<string>("");
  const left = (end - now) / 1000;
  const warning = left <= warnBefore && left > 0 && handled !== end;

  // Sleep until the warning is due, then tick every second.
  useEffect(() => {
    const untilWarning = end - warnBefore * 1000 - Date.now();
    if (untilWarning > 0) {
      const timer = window.setTimeout(() => setNow(Date.now()), untilWarning);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [end, warnBefore]);

  useEffect(() => {
    if (left <= 0 && timedOut.current !== end) {
      timedOut.current = end;
      onTimeout();
    }
  }, [left, end, onTimeout]);

  useEffect(() => {
    if (!warning) return;
    const s = Math.ceil(left);
    const due = s === Math.ceil(warnBefore) || s % 60 === 0 || s === 20;
    const words = `You’ll be signed out in ${spoken(left)}.`;
    if (due && lastSpoken.current !== words) {
      lastSpoken.current = words;
      announce(words, "assertive");
    }
  }, [warning, left, warnBefore]);

  return (
    <AlertDialog open={warning}>
      <AlertDialogContent
        tone="warning"
        title="Are You Still There?"
        description={
          <>
            For your security, we’ll sign you out in{" "}
            <strong className="font-semibold text-modal-title tabular-nums">{clock(left)}</strong>{" "}
            because there’s been no activity. Anything you haven’t saved may be lost.
          </>
        }
        actionLabel="Stay Signed In"
        cancelLabel="Sign Out"
        escapeAction="action"
        onAction={async () => {
          await onStaySignedIn();
          setHandled(end);
        }}
        onCancel={() => {
          setHandled(end);
          onSignOut();
        }}
      />
    </AlertDialog>
  );
}
