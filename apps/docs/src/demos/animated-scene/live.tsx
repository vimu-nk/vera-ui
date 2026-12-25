import { EmptyState } from "@vera-ui/react";
import { AnimatedScene } from "@vera-ui/rive/scenes";

export default function Example() {
  return (
    <EmptyState
      title="Every Request Is Answered"
      illustration={<AnimatedScene name="all-done" />}
      headingLevel={3}
    >
      New vacation requests show up here.
    </EmptyState>
  );
}
