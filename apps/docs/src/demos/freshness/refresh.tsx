import { Freshness } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [at, setAt] = useState(() => Date.now() - 12 * 60_000);
  return <Freshness updatedAt={at} staleAfter={10 * 60_000} onRefresh={() => setAt(Date.now())} />;
}
