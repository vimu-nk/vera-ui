import { X } from "@phosphor-icons/react";
import { Button, Icon } from "@vera-ui/react";
import { hint, type MoveFailure, PlaceProblem } from "@vera-ui/react/kit";
import type { ReactElement } from "react";

/** Says what could not be saved and why, until people have read it. */
export function SaveFailure({
  failure,
  onDismiss,
}: {
  failure: MoveFailure | null;
  onDismiss: () => void;
}): ReactElement | null {
  if (!failure) return null;
  return (
    <div className="mb-3 flex animate-enter items-center gap-2 reduced-motion:animate-none">
      <PlaceProblem words={[`${failure.title} is back where it was`, failure.words]} blocked />
      <Button
        variant="ghost"
        size="sm"
        iconOnly
        aria-label="Dismiss"
        onClick={onDismiss}
        {...hint("Dismiss")}
      >
        <Icon icon={X} />
      </Button>
    </div>
  );
}
