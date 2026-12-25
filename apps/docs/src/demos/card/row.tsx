import { Card } from "@vera-ui/react";
import { vans } from "../pictures";

export default function Example() {
  return (
    <div className="w-[32rem] max-w-full">
      <Card
        layout="row"
        eyebrow="Bay 3"
        title="Dent on the Side Panel"
        description="Found at the morning check. Safe to drive, and the repair is on Friday."
        image={vans.dent}
        imageAlt="Dent on the side panel, circled"
        href="/damage/3"
      />
    </div>
  );
}
