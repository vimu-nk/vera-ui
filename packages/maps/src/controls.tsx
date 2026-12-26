import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowsOutCardinal,
  ArrowUp,
  CornersOut,
  Minus,
  Plus,
} from "@phosphor-icons/react";
import { Icon, type IconComponent } from "@vera-ui/react";
import { cn, hint, useWords } from "@vera-ui/react/kit";
import { type ReactElement, useState } from "react";
import { mapWords } from "./words";

const KEY =
  "flex size-8 cursor-pointer items-center justify-center bg-transparent text-map-control-text outline-none transition-colors duration-fast-01 hover:bg-layer-01-hover active:bg-layer-01-active focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-map-ring disabled:cursor-not-allowed disabled:text-text-disabled disabled:hover:bg-transparent pointer-coarse:size-10";
const PANEL =
  "overflow-hidden rounded-control border border-map-control-border bg-map-control shadow-raised";

function Key({
  label,
  icon,
  onPress,
  disabled,
  pressed,
  className,
}: {
  label: string;
  icon: IconComponent;
  onPress: () => void;
  disabled?: boolean;
  pressed?: boolean;
  className?: string;
}): ReactElement {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={pressed}
      disabled={disabled}
      onClick={onPress}
      className={cn(KEY, className)}
      {...hint(label)}
    >
      <Icon icon={icon} size="sm" />
    </button>
  );
}

/** Closer, further, everything, and arrows for people who cannot drag. */
export function MapControls({
  onZoom,
  onFit,
  onNudge,
  closest,
  furthest,
}: {
  onZoom: (by: number) => void;
  onFit?: () => void;
  onNudge: (x: number, y: number) => void;
  closest: boolean;
  furthest: boolean;
}): ReactElement {
  const words = useWords("map", mapWords);
  const [arrows, setArrows] = useState(false);
  return (
    <div data-map-still="" className="absolute end-3 top-3 z-40 flex flex-col items-end gap-2">
      <div className={cn(PANEL, "flex flex-col divide-y divide-map-control-border")}>
        <Key label={words.zoomIn} icon={Plus} onPress={() => onZoom(1)} disabled={closest} />
        <Key label={words.zoomOut} icon={Minus} onPress={() => onZoom(-1)} disabled={furthest} />
        {onFit && <Key label={words.showEverything} icon={CornersOut} onPress={onFit} />}
        <Key
          label={words.moveWithArrows}
          icon={ArrowsOutCardinal}
          onPress={() => setArrows(!arrows)}
          pressed={arrows}
          className={arrows ? "bg-layer-01-selected" : undefined}
        />
      </div>
      {arrows && (
        <div className={cn(PANEL, "grid animate-enter grid-cols-3")}>
          <Key
            label={words.moveUp}
            icon={ArrowUp}
            onPress={() => onNudge(0, 120)}
            className="col-start-2"
          />
          <Key
            label={words.moveLeft}
            icon={ArrowLeft}
            onPress={() => onNudge(120, 0)}
            className="col-start-1 row-start-2"
          />
          <Key
            label={words.moveRight}
            icon={ArrowRight}
            onPress={() => onNudge(-120, 0)}
            className="col-start-3 row-start-2"
          />
          <Key
            label={words.moveDown}
            icon={ArrowDown}
            onPress={() => onNudge(0, -120)}
            className="col-start-2 row-start-3"
          />
        </div>
      )}
    </div>
  );
}
