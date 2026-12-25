import { OfflineBanner, Switch } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [online, setOnline] = useState(true);
  return (
    <div className="grid justify-items-start gap-4">
      <Switch label="Connection" checked={online} onCheckedChange={setOnline} />
      <div className="w-full">
        <OfflineBanner online={online} pending={3} onRetry={() => setOnline(true)} />
      </div>
    </div>
  );
}
