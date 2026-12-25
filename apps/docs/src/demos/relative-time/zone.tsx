import { RelativeTime } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="type-body-02">
      Leaves Boston{" "}
      <RelativeTime date="2026-12-23T19:30:00Z" format="exact" timeZone="America/New_York" />
    </p>
  );
}
