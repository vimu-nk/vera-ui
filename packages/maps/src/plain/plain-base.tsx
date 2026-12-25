import { memo, type ReactElement, useEffect, useMemo, useState } from "react";
import { type Camera, type LngLat, type Size, toLngLat, toWorld, worldSize } from "../camera";
import { type Land, PLANE, readLand, readShapes, type Shape } from "./land";
import { coarse } from "./land-coarse";

let world: Land | undefined;
let finer: Land | undefined;

/** From here on the coarse coast lines look like cut paper, so the finer ones load. */
const CLOSE = 2.6;

export interface PlainBaseProps {
  camera: Camera;
  size: Size;
  /** More exact shapes for the part of the world the map is about, drawn over the built-in ones. */
  land?: readonly (readonly (readonly LngLat[])[])[];
}

/**
 * The map that Vera brings along: coast lines and borders, with lines in the water that follow
 * the shore as on a sea chart. It needs no map service, no key and no network.
 */
export function PlainBase({ camera, size, land }: PlainBaseProps): ReactElement {
  world ??= readLand(coarse);
  const [fine, setFine] = useState(finer);
  const close = camera.zoom > CLOSE;
  useEffect(() => {
    if (!close || fine) return;
    let here = true;
    import("./land-fine").then(
      (file) => {
        finer ??= readLand(file.fine);
        if (here) setFine(finer);
      },
      // Without it the coarse lines stay, which is still a map.
      () => undefined,
    );
    return () => {
      here = false;
    };
  }, [close, fine]);
  const own = useMemo(() => (land ? readShapes(land) : []), [land]);
  const { land: shapes, borders } = close && fine ? fine : world;

  const scale = worldSize(camera.zoom) / PLANE;
  const x = size.width / 2 - camera.x * worldSize(camera.zoom);
  const y = size.height / 2 - camera.y * worldSize(camera.zoom);
  // Own shapes stand in for the built-in ones they lie on.
  const under = (shape: Shape) =>
    own.some(
      (each) =>
        shape.left > each.left - 40 &&
        shape.right < each.right + 40 &&
        shape.top > each.top - 40 &&
        shape.bottom < each.bottom + 40,
    );
  return (
    <svg
      aria-hidden="true"
      width={size.width}
      height={size.height}
      className="absolute inset-0 bg-map-water"
    >
      <Grid camera={camera} size={size} />
      {[-1, 0, 1].map((copy) => {
        const left = x + copy * worldSize(camera.zoom);
        const seen = (shape: Shape) =>
          left + shape.right * scale > -20 &&
          left + shape.left * scale < size.width + 20 &&
          y + shape.bottom * scale > -20 &&
          y + shape.top * scale < size.height + 20;
        const here = [
          ...shapes.filter((shape) => seen(shape) && !(own.length > 0 && under(shape))),
          ...own.filter(seen),
        ];
        if (here.length === 0) return null;
        return (
          <g
            key={copy}
            transform={`translate(${left} ${y}) scale(${scale})`}
            strokeLinejoin="round"
          >
            <Coast shapes={here} />
            <g className="stroke-map-country" strokeWidth={0.75} strokeOpacity={0.55} fill="none">
              {borders.filter(seen).map((border) => (
                <Line key={border.path} path={border.path} />
              ))}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/** Lines that follow the shore, widest first, then the land on top of them. */
const WATER = [
  { width: 30, className: "stroke-map-coast opacity-25" },
  { width: 28, className: "stroke-map-water" },
  { width: 17, className: "stroke-map-coast opacity-40" },
  { width: 15, className: "stroke-map-water" },
  { width: 7, className: "stroke-map-coast opacity-60" },
  { width: 5, className: "stroke-map-shallow" },
];

function Coast({ shapes }: { shapes: readonly Shape[] }): ReactElement {
  return (
    <>
      {WATER.map((line) => (
        <g key={line.width} className={line.className} strokeWidth={line.width} fill="none">
          {shapes.map((shape) => (
            <Line key={shape.path} path={shape.path} />
          ))}
        </g>
      ))}
      <g className="fill-map-land stroke-map-country" strokeWidth={0.75} fillRule="evenodd">
        {shapes.map((shape) => (
          <Line key={shape.path} path={shape.path} />
        ))}
      </g>
    </>
  );
}

const Line = memo(function Line({ path }: { path: string }): ReactElement {
  return <path d={path} vectorEffect="non-scaling-stroke" />;
});

/** Degrees between two lines of the grid, so that a few of them can be seen. */
const STEPS = [30, 15, 10, 5, 2, 1, 0.5, 0.2, 0.1];

/** Meridians and parallels, as faint as on a sea chart. */
function Grid({ camera, size }: PlainBaseProps): ReactElement {
  const world = worldSize(camera.zoom);
  const step = STEPS.find((each) => (each / 360) * world < 190) ?? 0.1;
  const half = { x: size.width / 2 / world, y: size.height / 2 / world };
  const north = toLngLat(0, Math.max(0, camera.y - half.y))[1];
  const south = toLngLat(0, Math.min(1, camera.y + half.y))[1];
  let path = "";
  for (
    let i = Math.ceil(((camera.x - half.x) * 360) / step);
    (i * step) / 360 < camera.x + half.x;
    i += 1
  )
    path += `M${(((i * step) / 360 - camera.x) * world + size.width / 2).toFixed(1)},0V${size.height}`;
  for (let i = Math.ceil(south / step); i * step < north; i += 1)
    path += `M0,${((toWorld([0, i * step]).y - camera.y) * world + size.height / 2).toFixed(1)}H${size.width}`;
  return <path d={path} fill="none" strokeWidth={1} className="stroke-map-grid opacity-30" />;
}
