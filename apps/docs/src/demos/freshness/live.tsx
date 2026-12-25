import { Freshness } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [at, setAt] = useState(() => Date.now() - 2 * 60_000);
  const [busy, setBusy] = useState(false);
  const refresh = () => {
    setBusy(true);
    setTimeout(() => {
      setAt(Date.now());
      setBusy(false);
    }, 1200);
  };
  return <Freshness updatedAt={at} onRefresh={refresh} refreshing={busy} />;
}
