import { RelativeTime } from "@vera-ui/react";

const now = Date.UTC(2026, 11, 23, 14, 30);

export default function Example() {
  return (
    <p className="type-body-02">
      Last scan <RelativeTime date={now - 5 * 60_000} now={now} />
    </p>
  );
}
