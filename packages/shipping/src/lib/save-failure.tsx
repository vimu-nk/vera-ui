import { X } from "@phosphor-icons/react";
import { Button, Icon } from "@vera-ui/react";
import { hint, type MoveFailure, PlaceProblem, scheduleWords, useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";

/** Says what could not be saved and why, until people have read it. */
export function SaveFailure({
  failure,
  onDismiss,
}: {
  failure: MoveFailure | null;
  onDismiss: () => void;
}): ReactElement | null {
  const words = useWords("schedule", scheduleWords);
  if (!failure) return null;
  return (
    <div className="mb-3 flex animate-enter items-center gap-2 reduced-motion:animate-none">
      <PlaceProblem words={[words.isBack(failure.title), failure.words]} blocked />
      <Button
        variant="ghost"
        size="sm"
        iconOnly
        aria-label={words.dismiss}
        onClick={onDismiss}
        {...hint(words.dismiss)}
      >
        <Icon icon={X} />
      </Button>
    </div>
  );
}
