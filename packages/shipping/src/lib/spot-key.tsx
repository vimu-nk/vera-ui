import { cn } from "@vera-ui/react";
import { type ReactElement, type ReactNode, useState } from "react";

export interface SpotItem {
  key: string;
  /** In Title Case: "Houston". */
  name: string;
  /** A CSS color for its square. */
  color?: string;
  /** Drawn in place of the square: an icon. */
  mark?: ReactNode;
  /** After the name: how many there are. */
  value?: ReactNode;
}

/** Which one stands out: the one under the pointer, or the one that was pressed. */
export function useSpot() {
  const [pressed, press] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  return { spot: over ?? pressed, pressed, press, setOver };
}

/**
 * A key whose names light up what they stand for. Pressing one keeps it lit, so people can follow
 * one port or one alarm through a busy picture; pressing it again lets go.
 */
export function SpotKey({
  items,
  label,
  state: { pressed, press, setOver },
}: {
  items: readonly SpotItem[];
  /** For screen readers: "Ports". */
  label: string;
  state: ReturnType<typeof useSpot>;
}): ReactElement {
  return (
    <ul
      aria-label={label}
      className="-mx-1.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 type-label-01"
    >
      {items.map((item) => (
        <li key={item.key} className="min-w-0">
          <button
            type="button"
            aria-pressed={pressed === item.key}
            onClick={() => press(pressed === item.key ? null : item.key)}
            onPointerEnter={(event) => event.pointerType !== "touch" && setOver(item.key)}
            onPointerLeave={() => setOver(null)}
            className={cn(
              "flex min-h-6 cursor-pointer items-center gap-1.5 rounded-plot px-1.5 text-start text-plot-key-text outline-none",
              "transition-colors duration-fast-02 hover:bg-plot-key-background-hover pointer-coarse:min-h-8",
              "focus-visible:outline-2 focus-visible:outline-focus",
              pressed === item.key &&
                "bg-plot-key-background-hover shadow-[inset_0_0_0_1.5px_var(--vera-color-text-primary)]",
            )}
          >
            {item.mark ??
              (item.color && (
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: item.color }}
                  className="size-2.5 shrink-0 rounded-[2px]"
                />
              ))}
            <span className="min-w-0 break-words">{item.name}</span>
            {item.value !== undefined && (
              <span className="font-semibold tabular-nums">{item.value}</span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
