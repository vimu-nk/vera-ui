import { ArrowUUpLeft, ArrowUUpRight } from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { IconButton } from "../icon-button/icon-button";
import { useWords } from "../lib/use-words";
import { type AnyTable, useTableContext } from "./context";
import { cellEditingWords } from "./words";

export interface EditHistoryProps {
  table?: AnyTable;
}

/** Undo and Redo buttons for the toolbar of a table people can edit. Ctrl Z and Ctrl Y do the same. */
export function EditHistory({ table: given }: EditHistoryProps): ReactElement | null {
  const table = useTableContext(given, "EditHistory");
  const words = useWords("cellEditing", cellEditingWords);
  const { editing } = table.options;
  if (!editing) return null;
  return (
    <span className="flex items-center">
      <IconButton
        icon={ArrowUUpLeft}
        label={words.undo}
        variant="ghost"
        disabled={!editing.canUndo}
        onClick={editing.undo}
      />
      <IconButton
        icon={ArrowUUpRight}
        label={words.redo}
        variant="ghost"
        disabled={!editing.canRedo}
        onClick={editing.redo}
      />
    </span>
  );
}
