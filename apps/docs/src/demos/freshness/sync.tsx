import { SyncStatus } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-3">
      <SyncStatus state="saving" />
      <SyncStatus state="synced" />
      <SyncStatus state="waiting" pending={3} />
      <SyncStatus state="offline" pending={3} />
      <SyncStatus state="error" onRetry={() => undefined} />
    </div>
  );
}
