import { Button, SessionTimeoutWarning } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [ends, setEnds] = useState<number | null>(null);
  return (
    <>
      <Button onClick={() => setEnds(Date.now() + 60_000)}>One Minute Left</Button>
      {ends !== null && (
        <SessionTimeoutWarning
          expiresAt={ends}
          onStaySignedIn={() => setEnds(null)}
          onSignOut={() => setEnds(null)}
          onTimeout={() => setEnds(null)}
        />
      )}
    </>
  );
}
