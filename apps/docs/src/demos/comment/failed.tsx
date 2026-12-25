import { Comment } from "@vera-ui/react";

export default function Example() {
  return (
    <Comment
      className="w-96 max-w-full"
      onRetry={() => undefined}
      comment={{
        id: "1",
        author: { name: "Tom Beckett" },
        date: "2026-12-02T09:40:00-05:00",
        text: "I'll call them this afternoon.",
        status: "failed",
        mine: true,
      }}
    />
  );
}
