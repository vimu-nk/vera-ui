import type { ReactElement } from "react";
import { useCount } from "../lib/count";
import { useWords } from "../lib/use-words";
import { SaveBar } from "../save-bar/save-bar";
import { cellEditingWords } from "./words";

export interface EditSaveBarProps {
  changes: number;
  problems: number;
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
}

/** Save Changes and Discard, along the bottom of a table that saves everything together. */
export function EditSaveBar({
  changes,
  problems,
  saving,
  onSave,
  onDiscard,
}: EditSaveBarProps): ReactElement | null {
  const write = useCount();
  const words = useWords("cellEditing", cellEditingWords);
  return (
    <SaveBar
      dirty={changes > 0}
      saving={saving}
      message={
        <>
          {words.unsaved(changes, write(changes))}
          {problems > 0 && (
            <span className="font-medium text-cell-error-text">
              {" "}
              {words.needFixing(problems, write(problems))}
            </span>
          )}
        </>
      }
      onSave={onSave}
      onDiscard={onDiscard}
      position="sticky"
      className="z-3 mx-3 my-3 w-auto"
    />
  );
}
