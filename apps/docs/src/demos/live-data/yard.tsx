import { Button, Container, Freshness, ItemList, LiveValue, Switch } from "@vera-ui/react";
import { useEffect, useState } from "react";

export default function Example() {
  const [connected, setConnected] = useState(true);
  const [at, setAt] = useState(() => Date.now());
  const [vans, setVans] = useState(38);
  const [waiting, setWaiting] = useState(0);
  useEffect(() => {
    if (!connected) return;
    const timer = setInterval(() => {
      setAt(Date.now());
      setVans((now) => now + (Math.random() > 0.5 ? 1 : -1));
      setWaiting((now) => Math.min(9, now + 1));
    }, 3000);
    return () => clearInterval(timer);
  }, [connected]);
  return (
    <div className="mx-auto grid max-w-xl gap-4">
      <Container
        title="On the Road"
        actions={<Freshness updatedAt={at} live={connected} staleAfter={5000} />}
      >
        <p className={`type-heading-06 ${connected ? "" : "text-text-secondary"}`}>
          <LiveValue value={vans} /> vans
        </p>
      </Container>
      <Container title="Orders" padding="none">
        {waiting > 0 && (
          <div className="p-2">
            <Button size="sm" variant="subtle" fullWidth onClick={() => setWaiting(0)}>
              {waiting === 1 ? "Show 1 New Order" : `Show ${waiting} New Orders`}
            </Button>
          </div>
        )}
        <ItemList
          label="Orders"
          items={[
            { id: "1", title: "Order 4473", description: "Blue Harbor Hotels" },
            { id: "2", title: "Order 4472", description: "Orchid Print House" },
          ]}
        />
      </Container>
      <Switch label="Connected" checked={connected} onCheckedChange={setConnected} />
    </div>
  );
}
