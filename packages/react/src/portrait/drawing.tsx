import type { ReactNode } from "react";
import type {
  PortraitBeard,
  PortraitClothes,
  PortraitGlasses,
  PortraitHair,
  PortraitHeadwear,
  PortraitLook,
} from "./looks";

// Everything is drawn on a grid of 64, and every part fits on every other.

/** A color token of the portraits: `paint("skin-tan")`. */
export const paint = (name: string): string => `var(--vera-portrait-${name})`;

/** What lies behind the head, and what lies on it. */
interface Layers {
  back?: ReactNode;
  front?: ReactNode;
  /** For hair that a hat would cut off flat: what lies behind the head then. */
  under?: ReactNode;
}

const HAIR: Record<PortraitHair, Layers> = {
  bald: {},
  buzz: {
    front: (
      <path
        opacity=".82"
        d="M21 27C20.600 17.500 25 14.600 32 14.600s11.400 2.900 11 12.400C41.600 22.600 38 21 32 21s-9.600 1.600-11 6Z"
      />
    ),
  },
  short: {
    front: (
      <path d="M20.300 29C18.500 17 23 11.500 32.500 11.500S45.500 17 43.700 29c-1-2-1.600-4.400-2-7-5.200 1.200-12.200 1.200-19.400 0-.4 2.600-1 5-2 7Z" />
    ),
  },
  side: {
    front: (
      <path d="M20.300 29.500C17.800 16.500 23.500 10.500 34 10.500c9 0 12 7 9.700 19-1-2.200-1.700-4.700-2-7.500-6 .2-11.200-1.600-14.200-5-.8 3-2.500 5.200-5 6.500-.4 2.600-1.200 4.800-2.200 6Z" />
    ),
  },
  quiff: {
    front: (
      <path d="M20.500 29c-1.200-6.500-.6-11 2-14 1.800-4.600 7-6.600 12.500-6 5.500.6 9.600 4 9.300 9.500.4 3.300.2 7-.8 10.500-1-2.300-1.600-4.700-1.900-7.500-3-3.200-7-4.500-11.600-3.700-3.200.6-5.900 2-7.600 4.200-.3 2.600-.9 5-1.900 7Z" />
    ),
  },
  curls: {
    front: (
      <>
        <path d="M21 28c-1-9 3-13 11-13s12 4 11 13c-1.500-4.500-5-7-11-7s-9.500 2.500-11 7Z" />
        <circle cx="21.500" cy="22.500" r="4" />
        <circle cx="24" cy="16.500" r="4.600" />
        <circle cx="30" cy="13" r="4.900" />
        <circle cx="36.500" cy="13.600" r="4.700" />
        <circle cx="41" cy="17.800" r="4.300" />
        <circle cx="42.600" cy="23.500" r="3.700" />
      </>
    ),
  },
  afro: {
    under: (
      <>
        <ellipse cx="19" cy="28.500" rx="5.500" ry="7.500" />
        <ellipse cx="45" cy="28.500" rx="5.500" ry="7.500" />
      </>
    ),
    back: (
      <path d="M32 5.500c11 0 18 7.500 18 17 0 9-5.500 15.500-18 15.500S14 31.500 14 22.500c0-9.500 7-17 18-17Z" />
    ),
    front: (
      <path d="M20.500 28.500C19 16 24 11 32 11s13 5 11.500 17.500C42 23 38.500 20.500 32 20.500S22 23 20.500 28.500Z" />
    ),
  },
  bob: {
    back: (
      <path d="M17 29C16 15.500 22 9.500 32 9.500S48 15.500 47 29l.6 11.500c.1 2.400-1.300 3.500-3.600 3.500H20c-2.300 0-3.700-1.100-3.600-3.500Z" />
    ),
    front: (
      <path d="M20.600 29C19.500 17.500 24 13 32 13s12.500 4.500 11.400 16c-4.400-1.200-7.600-4-9.400-8.200-2.400 4.400-7.200 7.400-13.400 8.200Z" />
    ),
  },
  long: {
    back: (
      <path d="M16.800 30C15.600 14.500 22 9 32 9s16.400 5.500 15.200 21c-.2 9 1 15.500 3.300 23H13.500c2.300-7.500 3.500-14 3.300-23Z" />
    ),
    front: (
      <path d="M20.600 30.500C19 17.500 24 12.500 32 12.500S45 17.500 43.400 30.500C41.800 26 37 22.500 32 17.600c-5 4.900-9.800 8.400-11.400 12.900Z" />
    ),
  },
  waves: {
    back: (
      <path d="M17 27C15.500 14 22 8.800 32 8.800S48.500 14 47 27c3 2.500 3 6 .8 8.500 2.700 3 2.200 6.500-.5 8.500 1.200 3.500-1.300 6-4.800 6h-21c-3.500 0-6-2.500-4.800-6-2.700-2-3.200-5.500-.5-8.500-2.200-2.500-2.200-6 .8-8.500Z" />
    ),
    front: (
      <path d="M20.600 29.500C18.800 17 24 12 33 12c8.500 0 12 6 10.400 17.500-1.200-3.600-3-6.200-5.600-8-5.600 2.600-12.700 1.500-14.700 1.500-.8 2.600-1.500 4.700-2.500 6.500Z" />
    ),
  },
  bun: {
    back: <circle cx="32" cy="8.200" r="5.800" />,
    front: (
      <path d="M20.500 29C18.800 17 24 12 32 12s13.200 5 11.500 17C42 22.800 38 19.600 32 19.600S22 22.800 20.500 29Z" />
    ),
  },
  ponytail: {
    under: (
      <path d="M42 22.500c6-1.500 10.500 1.500 10.300 8C52.100 37.500 50.500 43 47 48.500c-1.200-5-3-8-5-12Z" />
    ),
    back: (
      <path d="M38 13c9-3.500 15 2 14.500 11.500C52.200 32 50.500 38 47 44c-1.200-5-3.500-8.500-5-13Z" />
    ),
    front: (
      <path d="M20.500 29C18.800 17 24 12 32 12s13.200 5 11.500 17c-1-5-4.500-9-10-10.500-3 4-7 6.500-11 7.200-.4 1.200-1 2.300-2 3.300Z" />
    ),
  },
  braids: {
    back: (
      <>
        <path d="M17.500 28C16 14.500 22 9.500 32 9.500S48 14.500 46.500 28Z" />
        {[0, 1, 2, 3].map((knot) => (
          <g key={knot}>
            <ellipse cx={17.5 - knot * 0.4} cy={30 + knot * 6} rx={3.7 - knot * 0.25} ry="3.700" />
            <ellipse cx={46.5 + knot * 0.4} cy={30 + knot * 6} rx={3.7 - knot * 0.25} ry="3.700" />
          </g>
        ))}
      </>
    ),
    front: (
      <path d="M20.600 29.500C19 17.500 24 12.500 32 12.500s13 5 11.400 17C41.800 24.600 37.500 21 32 17.200c-5.500 3.800-9.800 7.400-11.400 12.300Z" />
    ),
  },
};

const HEADWEAR: Record<
  Exclude<PortraitHeadwear, "none">,
  (color: string, shade: string) => Layers
> = {
  headscarf: (color, shade) => ({
    back: (
      <path
        fill={shade}
        d="M32 8c11.500 0 16 8.500 16 20 0 10 .5 17 4 26H12c3.500-9 4-16 4-26C16 16.500 20.500 8 32 8Z"
      />
    ),
    front: (
      <>
        <path
          fill={color}
          fillRule="evenodd"
          d="M32 8c11.500 0 16 8.500 16 20 0 9-1.500 17.500-6 23.500-3 2.500-17 2.500-20 0-4.500-6-6-14.500-6-23.500C16 16.500 20.500 8 32 8Zm0 8.500c-7 0-10 4.500-10 12.500 0 8.500 4 14 10 14s10-5.500 10-14c0-8-3-12.500-10-12.500Z"
        />
        <path
          fill="none"
          stroke={shade}
          strokeWidth="1.300"
          strokeLinecap="round"
          d="M21.500 44.500c5 4 14.500 4.500 21.500-1"
        />
      </>
    ),
  }),
  turban: (color, shade) => ({
    front: (
      <>
        <path
          fill={color}
          d="M20.600 26.800c-1.700.3-2.700-.7-2.900-2.400C16.500 12.500 22 6.500 32 6.500s15.500 6 14.300 17.900c-.2 1.700-1.200 2.700-2.900 2.400C41.500 22 38 19.300 32 17.600c-6 1.700-9.500 4.400-11.400 9.200Z"
        />
        <path
          fill="none"
          stroke={shade}
          strokeWidth="1.300"
          strokeLinecap="round"
          d="M19.500 21c5-1.200 9.500-4 12.500-8.500M44.500 21C39.500 19.800 35 17 32 12.500M22.500 13.500c3 .2 6.500-1.200 9.500-4"
        />
      </>
    ),
  }),
  hardhat: () => ({
    front: (
      <>
        <path
          fill={paint("hardhat")}
          d="M19 23.500C18.600 12.500 24 7.800 32 7.800s13.400 4.700 13 15.700Z"
        />
        <g fill={paint("hardhat-shade")}>
          <rect x="29.300" y="6.600" width="5.400" height="14" rx="1.600" />
          <rect x="15.800" y="22" width="32.400" height="3.600" rx="1.800" />
        </g>
      </>
    ),
  }),
  cap: (color, shade) => ({
    front: (
      <>
        <path fill={color} d="M19.800 23.500C19 13.500 24 9.300 32 9.300s13 4.200 12.200 14.200Z" />
        <path
          fill={shade}
          d="M19.500 22.300h25.300c4 .4 7.200 1.700 8.700 4.200-10-1.400-22-1.400-34 0Z"
        />
      </>
    ),
  }),
};

const BEARD: Record<PortraitBeard, ReactNode> = {
  none: null,
  stubble: (
    <path
      opacity=".28"
      d="M21 30c0 10 4 14.200 11 14.200S43 40 43 30c-1.200 3.200-3.200 4.300-6 3.900-3.300-.5-6.700-.5-10 0-2.800.4-4.800-.7-6-3.900Z"
    />
  ),
  mustache: (
    <path d="M26.300 36.300c1-2.500 4-3.200 5.700-1.500 1.700-1.700 4.700-1 5.700 1.500-2.200.9-4.300.7-5.700-.4-1.400 1.100-3.500 1.300-5.700.4Z" />
  ),
  beard: (
    <path d="M20.800 29c0 12.500 4.200 17.500 11.200 17.500S43.200 41.500 43.200 29c-1.200 4-3.200 5.400-6.200 4.900-3.300-.5-6.700-.5-10 0-3 .5-5-.9-6.200-4.900Z" />
  ),
};

const GLASSES: Record<PortraitGlasses, ReactNode> = {
  none: null,
  round: (
    <g strokeWidth="1.300">
      <circle cx="27" cy="29.300" r="3.900" />
      <circle cx="37" cy="29.300" r="3.900" />
      <path d="M30.900 28.800c.7-.5 1.500-.5 2.200 0" />
    </g>
  ),
  square: (
    <path
      strokeWidth="1.500"
      strokeLinejoin="round"
      d="M22.800 26.400h8v4c0 1.500-1 2.400-2.400 2.400h-3.200c-1.400 0-2.400-.9-2.400-2.400ZM33.200 26.400h8v4c0 1.500-1 2.400-2.400 2.400h-3.200c-1.400 0-2.400-.9-2.400-2.400ZM30.800 27.600h2.400"
    />
  ),
};

const BODY = "M7 65C7 54.500 14.500 49.800 26 48.600h12C49.500 49.800 57 54.500 57 65Z";
const CLOTHES: Record<PortraitClothes, (color: string, shade: string, neck: string) => ReactNode> =
  {
    tee: (color, shade, neck) => (
      <>
        <path fill={color} d={BODY} />
        <path
          fill={shade}
          d="M24.600 48.700c1.400 4.700 4 6.900 7.400 6.900s6-2.200 7.400-6.900l-1.900-.1c-1.100 3-3 4.600-5.500 4.600s-4.400-1.600-5.500-4.600Z"
        />
        <path fill={neck} d="M26.500 47h11c-.7 4-2.700 6.200-5.500 6.200S27.200 51 26.500 47Z" />
      </>
    ),
    shirt: (color, shade, neck) => (
      <>
        <path fill={color} d={BODY} />
        <path fill={neck} d="M27 47h10l-5 8.500Z" />
        <path
          fill={shade}
          d="M26.200 47.200 32 55.300l-4.800 5-4.600-10.900ZM37.800 47.200 32 55.300l4.800 5 4.600-10.900Z"
        />
      </>
    ),
    blazer: (color, shade, neck) => (
      <>
        <path fill={paint("undershirt")} d="M24 48h16l-8 17Z" />
        <path fill={neck} d="M27.200 47h9.600L32 54Z" />
        <path
          fill={color}
          d="M25 48.700C14.200 50 7 54.600 7 65h24ZM39 48.700C49.800 50 57 54.600 57 65H33Z"
        />
        <path
          fill={shade}
          d="m25.300 48.200-4.300 5 3 1.400-1.600 2.200L31.600 65ZM38.700 48.200l4.300 5-3 1.400 1.600 2.200L32.400 65Z"
        />
      </>
    ),
    vest: (_color, _shade, neck) => (
      <>
        <path fill={paint("vest")} d={BODY} />
        <path fill={neck} d="M26.500 47h11c-.7 4-2.700 6-5.500 6s-4.800-2-5.500-6Z" />
        <path
          fill={paint("vest-panel")}
          d="M23 49c-4.500.6-8.200 1.700-11 3.600L15 65h15.600ZM41 49c4.500.6 8.200 1.700 11 3.600L49 65H33.400Z"
        />
        <path
          fill={paint("vest-stripe")}
          d="m16.600 50.500 3.300-1L24.700 65h-3.600ZM47.400 50.500l-3.300-1L39.300 65h3.600Z"
        />
      </>
    ),
    hoodie: (color, shade, neck) => (
      <>
        <path fill={shade} d="M20 52c-.5-5 4.500-8 12-8s12.500 3 12 8c-2 6-22 6-24 0Z" />
        <path fill={color} d={BODY} />
        <path
          fill={shade}
          d="M23 48.800c1.600 5.800 4.800 8.700 9 8.700s7.400-2.900 9-8.700l-3.600-.4c-1 3.200-2.900 4.800-5.400 4.800s-4.400-1.600-5.400-4.800Z"
        />
        <path
          fill={neck}
          d="M26.600 47h10.800c-.7 4-2.700 6.200-5.400 6.200s-4.700-2.200-5.400-6.200Z"
        />
        <path
          stroke={paint("cord")}
          strokeWidth="1.200"
          strokeLinecap="round"
          d="M28.500 57v4.500M35.500 57v4.500"
        />
      </>
    ),
  };

/** Hair that comes out under a hat: only what is below its brim. */
function Under({ children }: { children: ReactNode }): ReactNode {
  return (
    children && (
      <svg
        y="22"
        width="64"
        height="42"
        viewBox="0 22 64 42"
        aria-hidden="true"
        // Said twice: browsers scale by the attributes, and a button gives every icon in it a size.
        style={{ width: 64, height: 42 }}
      >
        {children}
      </svg>
    )
  );
}

/** The inside of the picture, on a grid of 64. */
export function Drawing({ look }: { look: Required<PortraitLook> }): ReactNode {
  const skin = paint(`skin-${look.skin}`);
  const shade = paint(`skin-${look.skin}-shade`);
  const hair = paint(`hair-${look.hairColor}`);
  const cloth = paint(`cloth-${look.clothesColor}`);
  const covered = look.headwear !== "none";
  const scarf = look.headwear === "headscarf";
  const hat = look.headwear === "none" ? {} : wear(look.headwear, look.headwearColor);
  let { back, front, under } = HAIR[look.hair];
  if (scarf) back = front = null;
  else if (covered) {
    back = look.hair === "bun" ? null : (under ?? <Under>{back}</Under>);
    front = look.headwear === "turban" ? null : <Under>{front}</Under>;
  }
  return (
    <>
      <path fill={paint(`back-${look.background}`)} d="M0 0h64v64H0Z" />
      <g transform="translate(0 3)">
        <g fill={hair}>{back}</g>
        {hat.back}
        <path
          fill={shade}
          d="M26.500 38h11v10c0 3.400-2 5.500-5.500 5.500s-5.500-2.100-5.500-5.500Z"
        />
        {CLOTHES[look.clothes](cloth, paint(`cloth-${look.clothesColor}-shade`), shade)}
        {!scarf && (
          <g fill={shade}>
            <circle cx="20.800" cy="30" r="2.700" />
            <circle cx="43.200" cy="30" r="2.700" />
          </g>
        )}
        <path
          fill={skin}
          d="M32 14.500c7.500 0 11.300 4.800 11.300 13.300 0 9.500-4 16.200-11.300 16.200s-11.300-6.700-11.300-16.200c0-8.500 3.800-13.300 11.300-13.300Z"
        />
        <g fill={hair}>{BEARD[look.beard]}</g>
        {/* Below 32 pixels a small face turns to dust, so two bigger eyes take its place. */}
        <g fill={paint("ink")} className="@max-[32px]:hidden">
          <circle cx="27" cy="29.500" r="1.450" />
          <circle cx="37" cy="29.500" r="1.450" />
          <path
            fill="none"
            stroke={paint(look.beard === "beard" ? "mouth-on-beard" : "ink")}
            strokeWidth="1.400"
            strokeLinecap="round"
            d={look.mood === "calm" ? "M29.500 37.800h5" : "M28.300 37c2 2.400 5.400 2.400 7.400 0"}
          />
        </g>
        <g fill={paint("ink")} className="hidden @max-[32px]:inline">
          <circle cx="27" cy="30" r="1.900" />
          <circle cx="37" cy="30" r="1.900" />
        </g>
        <g fill={hair}>{front}</g>
        <g fill="none" stroke={paint("ink")} className="@max-[32px]:hidden">
          {GLASSES[look.glasses]}
        </g>
        {hat.front}
      </g>
    </>
  );
}

const wear = (
  headwear: Exclude<PortraitHeadwear, "none">,
  color: Required<PortraitLook>["headwearColor"],
): Layers => HEADWEAR[headwear](paint(`cloth-${color}`), paint(`cloth-${color}-shade`));
