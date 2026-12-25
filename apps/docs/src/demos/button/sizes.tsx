import { Button } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Assign</Button>
      <Button>Assign Driver</Button>
      <Button size="lg">Assign Driver</Button>
      <Button size="xl">Start Trip</Button>
    </div>
  );
}
