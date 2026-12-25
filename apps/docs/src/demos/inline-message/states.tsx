import { InlineMessage } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-3">
      <InlineMessage state="saving">Saving</InlineMessage>
      <InlineMessage state="saved" fadeAfter={0}>
        Saved 2 min ago
      </InlineMessage>
      <InlineMessage state="info">Only you can see this note</InlineMessage>
      <InlineMessage state="warning">3 rows need fixing</InlineMessage>
      <InlineMessage state="error" onRetry={() => undefined}>
        Not saved. Your text is still here.
      </InlineMessage>
    </div>
  );
}
