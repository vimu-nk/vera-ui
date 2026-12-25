import type { ReactElement } from "react";
import { useCount } from "../lib/count";
import { SaveBar } from "../save-bar/save-bar";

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
  return (
    <SaveBar
      dirty={changes > 0}
      saving={saving}
      message={
        <>
          {write(changes)} unsaved {changes === 1 ? "change" : "changes"}.
          {problems > 0 && (
            <span className="font-medium text-cell-error-text">
              {" "}
              {write(problems)} {problems === 1 ? "needs" : "need"} fixing first.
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
