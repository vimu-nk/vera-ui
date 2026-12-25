import { Freshness } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-3">
      <Freshness updatedAt={Date.now()} live />
      <Freshness updatedAt={Date.now() - 3 * 60_000} />
      <Freshness updatedAt={Date.now() - 50 * 60_000} />
      <Freshness updatedAt={null} />
    </div>
  );
}
