import { announce, MenuContent, type MenuContentProps, MenuItem } from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import { type ReactElement, useState } from "react";
import { richTextEditorWords } from "../words";

const COLUMNS = 6;
const ROWS = 5;
const CELLS = Array.from({ length: COLUMNS * ROWS }, (_, at) => at);
const STEPS: Record<string, readonly [number, number] | undefined> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
};
const within = (value: number, most: number) => Math.min(most, Math.max(1, value));

/**
 * The size of a new table: point at the last square, or use the arrow keys and Enter. It is a menu
 * with one item, whose name is the size, so screen readers hear what Enter will do.
 */
export function TableSize({
  onChoose,
  nested = false,
  ...content
}: {
  onChoose: (columns: number, rows: number) => void;
  /** It opened from another menu, so the left arrow goes back there from the first column. */
  nested?: boolean;
} & MenuContentProps): ReactElement {
  const words = useWords("richTextEditor", richTextEditorWords);
  const [[columns, rows], setSize] = useState<readonly [number, number]>([3, 3]);
  const point = ({ target }: { target: EventTarget }) => {
    const at = Number((target as HTMLElement).closest<HTMLElement>("[data-cell]")?.dataset.cell);
    if (!Number.isNaN(at)) setSize([(at % COLUMNS) + 1, Math.floor(at / COLUMNS) + 1]);
  };
  return (
    <MenuContent
      {...content}
      onKeyDown={(event) => {
        const { key, target, currentTarget } = event;
        if (key === "Enter" && target === currentTarget) {
          event.preventDefault();
          currentTarget.querySelector<HTMLElement>("[role=menuitem]")?.click();
          return;
        }
        const step = STEPS[key];
        if (!step || (nested && key === "ArrowLeft" && columns === 1)) return;
        event.preventDefault();
        event.stopPropagation();
        event.preventBaseUIHandler();
        const next = [within(columns + step[0], COLUMNS), within(rows + step[1], ROWS)] as const;
        setSize(next);
        announce(words.tableSize(...next));
      }}
    >
      <MenuItem
        onPointerMove={point}
        onPointerDown={point}
        onClick={() => onChoose(columns, rows)}
        className="h-auto justify-center p-2 max-md:h-auto data-[highlighted]:bg-transparent data-[highlighted]:active:bg-transparent"
      >
        <span className="grid justify-center gap-2 text-center type-label-01">
          <span aria-hidden="true" className="grid grid-cols-6 gap-1">
            {CELLS.map((at) => (
              <span
                key={at}
                data-cell={at}
                className={cn(
                  "size-5.5 rounded-[3px] border max-md:size-9",
                  at % COLUMNS < columns && at / COLUMNS < rows
                    ? "border-interactive bg-interactive-subtle"
                    : "border-border-strong-01",
                )}
              />
            ))}
          </span>
          {words.tableSize(columns, rows)}
        </span>
      </MenuItem>
    </MenuContent>
  );
}
