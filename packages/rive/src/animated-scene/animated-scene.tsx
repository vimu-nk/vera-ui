import { cn } from "@vera-ui/react/kit";
import { type CSSProperties, type ReactElement, useId, useState } from "react";

export type SceneName =
  | "all-done"
  | "nothing-here"
  | "no-connection"
  | "scan"
  | "sign"
  | "upload"
  | "no-access"
  | "went-wrong"
  | "maintenance"
  | "first-one"
  | "sent"
  | "waiting";

export interface AnimatedSceneProps {
  /** Which of the twelve scenes. */
  name: SceneName;
  /** `sm` for a card, `md` for a panel, `lg` for a whole page. @default "md" */
  size?: "sm" | "md" | "lg";
  /**
   * What it shows, for people who can't see it. Leave it out next to a title that already says
   * so, as in an Empty State or on an Error Page.
   */
  label?: string;
  /** Shows the last picture without playing. @default false */
  still?: boolean;
  className?: string;
}

const WIDTH = { sm: "w-28", md: "w-40", lg: "w-56" };

/** When a piece starts, in milliseconds. */
const at = (delay: number, more?: Record<string, string>): CSSProperties =>
  ({ "--at": `${delay}ms`, ...more }) as CSSProperties;

/**
 * Twelve small scenes for moments when a page has little to show. They play once when they appear
 * and again when people point at them. With less motion they show their last picture at once.
 */
export function AnimatedScene({
  name,
  size = "md",
  label,
  still = false,
  className,
}: AnimatedSceneProps): ReactElement {
  const [run, setRun] = useState(0);
  const [since, setSince] = useState(() => Date.now());
  const Drawing = SCENES[name];
  return (
    <svg
      viewBox="0 0 160 120"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-scene={name}
      data-still={still ? "" : undefined}
      onPointerEnter={(event) => {
        // Not while it still plays, and not for a finger that only scrolls past.
        if (event.pointerType !== "mouse" || Date.now() - since < 3200) return;
        setSince(Date.now());
        setRun((now) => now + 1);
      }}
      className={cn("vera-scene h-auto max-w-full shrink-0", WIDTH[size], className)}
    >
      <g key={run}>
        <g className="vera-scene-corners">
          <path d="M6 22V12a6 6 0 0 1 6-6h10" style={at(0, { "--x": "9px", "--y": "9px" })} />
          <path d="M138 6h10a6 6 0 0 1 6 6v10" style={at(0, { "--x": "-9px", "--y": "9px" })} />
          <path d="M154 98v10a6 6 0 0 1-6 6h-10" style={at(0, { "--x": "-9px", "--y": "-9px" })} />
          <path d="M22 114H12a6 6 0 0 1-6-6V98" style={at(0, { "--x": "9px", "--y": "-9px" })} />
        </g>
        <Drawing />
      </g>
    </svg>
  );
}

function AllDone(): ReactElement {
  return (
    <>
      {[
        { y: 34, width: 52 },
        { y: 60, width: 38 },
        { y: 86, width: 46 },
      ].map(({ y, width }, index) => (
        <g key={y} data-play="rise" style={at(140 + index * 90)}>
          <circle cx="46" cy={y} r="8.5" className="paper ink" />
          <circle
            cx="46"
            cy={y}
            r="9.5"
            className="good"
            data-play="pop"
            style={at(620 + index * 300)}
          />
          <path
            d={`M42 ${y + 0.4}l2.9 2.9 5.4-6`}
            pathLength={1}
            className="on-color"
            data-play="draw"
            style={at(720 + index * 300)}
          />
          <path
            d={`M66 ${y}h${width}`}
            className="soft"
            data-play="quiet"
            style={at(700 + index * 300)}
          />
        </g>
      ))}
    </>
  );
}

function NothingHere(): ReactElement {
  return (
    <>
      <rect
        x="46"
        y="36"
        width="68"
        height="46"
        rx="6"
        className="dashed"
        data-play="fade"
        style={at(200)}
      />
      <path d="M58 52h22M58 64h34" className="dashed" data-play="fade" style={at(300)} />
      <g data-play="look" style={at(500)}>
        <path d="M112.5 86.5l11 11" className="ink thick" />
        <circle cx="103" cy="77" r="14" className="glass ink" />
        <path d="M95 74a9 9 0 0 1 6-5.5" className="shine" />
      </g>
    </>
  );
}

function NoConnection(): ReactElement {
  return (
    <>
      <g data-play="part" style={at(1150, { "--x": "5.5px" })}>
        <path d="M46 57h19" className="ink" />
        <path d="M65 51.5h4.5a5.5 5.5 0 0 1 0 11H65z" className="tint accent" />
        <path d="M75 54.5h3.5M75 59.5h3.5" className="accent" />
      </g>
      <g data-play="part" style={at(1150, { "--x": "-5.5px" })}>
        <path d="M99 57h19" className="ink" />
        <path d="M99 51.5h-5a5.5 5.5 0 0 0 0 11h5z" className="paper ink" />
      </g>
      <g data-play="rise" style={at(120)}>
        <rect x="22" y="40" width="34" height="26" rx="4" className="paper ink" />
        <path d="M32 76h14M39 66v10" className="ink" />
        <path d="M29 48h12M29 54h7" className="soft" />
      </g>
      <g data-play="rise" style={at(200)}>
        <rect x="108" y="38" width="30" height="17" rx="4" className="paper ink" />
        <rect x="108" y="59" width="30" height="17" rx="4" className="paper ink" />
        <path d="M115 46.5h.01M115 67.5h.01" className="ink thick" />
        <path d="M123 46.5h8M123 67.5h8" className="soft" />
      </g>
      {["M83 45l-1.5-6", "M88 46l3.5-5", "M77.5 46.5l-4.5-4"].map((d, index) => (
        <path key={d} d={d} className="warm" data-play="pop" style={at(1300 + index * 60)} />
      ))}
    </>
  );
}

const BARS = [50, 54, 60, 64, 71, 75, 82, 86, 93, 98, 102, 109];

function Scan(): ReactElement {
  return (
    <>
      <rect
        x="38"
        y="30"
        width="84"
        height="58"
        rx="6"
        className="paper ink"
        data-play="rise"
        style={at(120)}
      />
      <g data-play="rise" style={at(160)}>
        {BARS.map((x, index) => (
          <path
            key={x}
            d={`M${x} 42v25`}
            className={index % 3 === 0 ? "bar wide" : "bar"}
            data-play="read"
            style={at(700 + index * 22)}
          />
        ))}
        <path d="M60 77h40" className="soft" />
      </g>
      <path d="M30 54.5h100" className="beam" data-play="sweep" style={at(520)} />
      <g data-play="pop" style={at(1750)}>
        <circle cx="122" cy="88" r="11.5" className="good ring" />
        <path d="M117.2 88.5l3.3 3.3 6.2-7" className="on-color" />
      </g>
    </>
  );
}

function Sign(): ReactElement {
  return (
    <>
      <g data-play="rise" style={at(120)}>
        <path
          d="M44 22a6 6 0 0 1 6-6h42l18 18v64a6 6 0 0 1-6 6H50a6 6 0 0 1-6-6z"
          className="paper ink"
        />
        <path d="M92 16v12a6 6 0 0 0 6 6h12" className="ink" />
        <path d="M56 38h22M56 48h40M56 58h32" className="soft" />
        <path d="M56 91h42" className="soft thin" />
      </g>
      <path
        d="M57 84c4-11 9-15 10.5-11s-6 13-3 13 5-9 8-9 0 8 3 8 4-8 7-8 1 7 4 7 6-4 9-6"
        pathLength={1}
        className="accent pen"
        data-play="write"
        style={at(560)}
      />
      <g data-play="hand" style={at(560)}>
        <path d="M95.5 78l3.2-9.2 21-21a4.2 4.2 0 0 1 6 6l-21 21z" className="tint ink" />
        <path d="M115 52.5l6 6" className="ink" />
      </g>
    </>
  );
}

function Upload(): ReactElement {
  const above = useId();
  return (
    <>
      <clipPath id={above}>
        <path d="M30 0h100v77H30z" />
      </clipPath>
      <g clipPath={`url(#${above})`}>
        <g data-play="lift" style={at(420)}>
          <path
            d="M62 28a5 5 0 0 1 5-5h18l13 13v35a5 5 0 0 1-5 5H67a5 5 0 0 1-5-5z"
            className="paper ink"
          />
          <path d="M85 23v8a5 5 0 0 0 5 5h8" className="ink" />
          <path d="M80 65V48M73 55l7-7 7 7" className="accent thick" />
        </g>
      </g>
      <path d="M40 76h80v22a6 6 0 0 1-6 6H46a6 6 0 0 1-6-6z" className="cover" />
      <path
        d="M40 78v18a6 6 0 0 0 6 6h68a6 6 0 0 0 6-6V78"
        className="ink"
        data-play="fade"
        style={at(100)}
      />
      <path d="M54 90h52" className="soft thick" data-play="fade" style={at(200)} />
      <path
        d="M54 90h52"
        pathLength={1}
        className="accent thick"
        data-play="fill"
        style={at(700)}
      />
    </>
  );
}

function NoAccess(): ReactElement {
  return (
    <>
      <g data-play="rise" style={at(120)}>
        <path
          d="M44 22a6 6 0 0 1 6-6h42l18 18v64a6 6 0 0 1-6 6H50a6 6 0 0 1-6-6z"
          className="paper ink"
        />
        <path d="M92 16v12a6 6 0 0 0 6 6h12" className="ink" />
        <path d="M56 40h22M56 51h40M56 62h28M56 73h20" className="soft" />
      </g>
      <g data-play="rise" style={at(520)}>
        <path
          d="M103 75v-8a10 10 0 0 1 20 0v8"
          className="ink"
          data-play="part"
          style={at(1050, { "--y": "-6px" })}
        />
        <rect x="97" y="74" width="32" height="25" rx="5" className="paper" />
        <rect x="97" y="74" width="32" height="25" rx="5" className="tint accent" />
        <path d="M113 83.5v6" className="accent thick" />
      </g>
    </>
  );
}

function WentWrong(): ReactElement {
  return (
    <g data-play="rise" style={at(120)}>
      <g data-play="part" style={at(800, { "--x": "4px" })}>
        <g transform="rotate(-3 60 60) translate(-3 1)">
          <path
            d="M80 28H42a6 6 0 0 0-6 6v52a6 6 0 0 0 6 6h36l-5-17 9-11-10-12z"
            className="paper ink"
          />
          <path d="M36 44h37.5" className="ink" />
          <path d="M44 36.2h.01M51 36.2h.01" className="ink thick" />
          <path d="M46 58h15M46 68h20M46 78h12" className="soft" />
        </g>
      </g>
      <g data-play="part" style={at(800, { "--x": "-4px" })}>
        <g transform="rotate(4 104 60) translate(4 1)">
          <path
            d="M88 28h32a6 6 0 0 1 6 6v52a6 6 0 0 1-6 6H86l-5-17 9-11-10-12z"
            className="paper ink"
          />
          <path d="M81.5 44H126" className="ink" />
          <path d="M99 58h17M97 68h12M98 78h18" className="soft" />
        </g>
      </g>
      {["M84 21l1-7", "M92 23l5-5", "M76 22.5l-4-5.5"].map((d, index) => (
        <path key={d} d={d} className="warm" data-play="pop" style={at(950 + index * 60)} />
      ))}
    </g>
  );
}

function Maintenance(): ReactElement {
  const board = useId();
  return (
    <>
      <path
        d="M52 44v52M108 44v52M44 96h16M100 96h16"
        className="ink"
        data-play="fade"
        style={at(120)}
      />
      <path d="M60 82h40" className="soft" data-play="fade" style={at(200)} />
      <g data-play="rise" style={at(220)}>
        <rect x="32" y="46" width="96" height="21" rx="4" className="paper" />
        <clipPath id={board}>
          <rect x="32" y="46" width="96" height="21" rx="4" />
        </clipPath>
        <g clipPath={`url(#${board})`}>
          <path
            d="M24 70l14-28M46 70l14-28M68 70l14-28M90 70l14-28M112 70l14-28"
            className="warm stripe"
            data-play="part"
            style={at(560, { "--x": "-22px" })}
          />
        </g>
        <rect x="32" y="46" width="96" height="21" rx="4" className="ink" />
        <path d="M47 44v-5a5 5 0 0 1 10 0v5z" className="paper ink" />
        <path d="M103 44v-5a5 5 0 0 1 10 0v5z" className="paper ink" />
      </g>
      {["M52 28v-5", "M42.5 31l-3.5-3.5", "M61.5 31l3.5-3.5"].map((d, index) => (
        <path key={d} d={d} className="warm" data-play="pop" style={at(1100 + index * 60)} />
      ))}
    </>
  );
}

function FirstOne(): ReactElement {
  return (
    <>
      <g data-play="fade" style={at(200)}>
        <rect x="40" y="70" width="80" height="20" rx="5" className="dashed" />
        <path d="M52 80h26" className="dashed" />
      </g>
      <g data-play="rise" style={at(480)}>
        <rect x="40" y="30" width="80" height="26" rx="5" className="paper ink" />
        <circle cx="54" cy="43" r="5" className="tint accent" />
        <path d="M66 40h28M66 47h18" className="soft" />
      </g>
      <circle cx="120" cy="56" r="11.5" className="blue ring" data-play="pop" style={at(1000)} />
      <path
        d="M120 50.5v11M114.5 56h11"
        pathLength={1}
        className="on-color"
        data-play="draw"
        style={at(1200)}
      />
    </>
  );
}

function Sent(): ReactElement {
  return (
    <>
      <path
        d="M26 92c16 4 27-1 30-10s-7-14-10-8 5 13 18 8 15-12 19-18"
        className="dashed"
        data-play="fade"
        style={at(760)}
      />
      <g data-play="fly" style={at(200, { "--x": "-58px", "--y": "38px" })}>
        <path d="M128 28L74 50l18 9 9 18z" className="paper ink" />
        <path d="M128 28L92 59v16l7.5-6" className="tint accent" />
        <path d="M128 28L92 59" className="ink" />
      </g>
    </>
  );
}

function Waiting(): ReactElement {
  const middle = { transformOrigin: "104px 76px" };
  return (
    <>
      <g data-play="rise" style={at(120)}>
        <rect x="36" y="26" width="60" height="68" rx="6" className="paper ink" />
        <path d="M48 42h.01M48 58h.01M48 74h.01" className="ink thick" />
        <path d="M58 42h26M58 58h18M58 74h12" className="soft" />
      </g>
      <g data-play="rise" style={at(320)}>
        <circle cx="104" cy="76" r="20" className="paper ink" />
        <path d="M104 59.5v.01M120.5 76h.01M104 92.5v.01M87.5 76h.01" className="ink" />
        <path
          d="M104 76V64"
          className="accent thick"
          data-play="turn"
          style={{ ...at(620, { "--turn": "-360deg" }), ...middle }}
        />
        <path
          d="M104 76l8 5"
          className="accent thick"
          data-play="turn"
          style={{ ...at(620, { "--turn": "-30deg" }), ...middle }}
        />
      </g>
    </>
  );
}

const SCENES: Record<SceneName, () => ReactElement> = {
  "all-done": AllDone,
  "nothing-here": NothingHere,
  "no-connection": NoConnection,
  scan: Scan,
  sign: Sign,
  upload: Upload,
  "no-access": NoAccess,
  "went-wrong": WentWrong,
  maintenance: Maintenance,
  "first-one": FirstOne,
  sent: Sent,
  waiting: Waiting,
};
