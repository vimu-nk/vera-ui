import { type CallTone, type PortCall, type ReadCall, readCalls, wayMade } from "../lib/calls";
import type { Port } from "../lib/cargo";
import { shippingWords } from "../words";

/** A port of the service, in the order it is served. */
export interface ServiceStop extends Port {
  /** Tells two calls at one port apart, "USSAV-west". @default the code */
  id?: string;
  timeZone?: string;
}

export interface SailingCall extends PortCall {
  /** The `id` of the stop, when a port is served twice. Without it, calls follow the order. */
  stop?: string;
  /** The vessel joins or leaves the service here, or the port is an extra one. */
  change?: "joins" | "leaves" | "extra";
}

/** One vessel on one voyage of the service. */
export interface Sailing {
  id: string;
  /** "Vera Horizon" */
  vessel: string;
  /** "612W" */
  voyage?: string;
  /** Her ports, in the order that she visits them. */
  calls: readonly SailingCall[];
  /** The whole sailing is off. A text says why: "Low demand after the holidays". */
  canceled?: boolean | string;
}

/** A call and the port of the service it belongs to. */
export interface PlacedCall {
  read: ReadCall<SailingCall>;
  /** Its place in `calls`. */
  index: number;
  column: number;
}

export interface ReadSailing {
  sailing: Sailing;
  calls: readonly ReadCall<SailingCall>[];
  /** For each port of the service, her call there. */
  byStop: ReadonlyMap<number, PlacedCall>;
  /** Extra calls, after the port of the service they follow. */
  extras: ReadonlyMap<number, readonly PlacedCall[]>;
  /** How far she is, counted in ports of the service, and whether she is at sea. */
  made: number;
  atSea: boolean;
  status: { tone: CallTone | "skipped"; words: string };
}

const idOf = (stop: ServiceStop) => stop.id ?? stop.code;

/** Reads a sailing against the ports of its service. */
export function readSailing(
  sailing: Sailing,
  stops: readonly ServiceStop[],
  now: number,
  limits: { onTimeWithin: number; lateFrom: number },
  words = shippingWords,
): ReadSailing {
  const calls = readCalls(sailing.calls, limits, words);
  const byStop = new Map<number, PlacedCall>();
  const extras = new Map<number, PlacedCall[]>();
  const columns: number[] = [];
  let last = -1;
  calls.forEach((read, index) => {
    const { call } = read;
    const column =
      call.change === "extra"
        ? -1
        : stops.findIndex((stop, i) =>
            call.stop ? idOf(stop) === call.stop : i > last && stop.code === call.code,
          );
    if (column < 0) {
      const after = Math.max(0, last);
      extras.set(after, [...(extras.get(after) ?? []), { read, index, column: after }]);
      columns.push(after + 0.5);
      return;
    }
    last = column;
    byStop.set(column, { read, index, column });
    columns.push(column);
  });

  const { made, sailing: atSea } = wayMade(calls, now);
  const whole = Math.floor(made);
  const from = columns[whole] ?? 0;
  const to = columns[whole + 1] ?? from;

  const current =
    calls.find((each) => each.state === "here") ??
    calls.find((each) => each.state === "next") ??
    calls.findLast((each) => each.state === "done");
  return {
    sailing,
    calls,
    byStop,
    extras,
    made: calls.some((each) => each.state === "done" || each.state === "here")
      ? from + (to - from) * (made - whole)
      : -1,
    atSea,
    status: sailing.canceled
      ? { tone: "skipped", words: words.canceled }
      : { tone: current?.tone ?? "good", words: current?.words ?? words.onTime },
  };
}
