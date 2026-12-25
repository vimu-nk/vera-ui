import { Steps } from "@vera-ui/react";

export default function Example() {
  return (
    <Steps
      orientation="vertical"
      aria-label="Move to Albany"
      current="move"
      steps={[
        { id: "count", label: "Count the Stock", description: "38,200 items on December 12" },
        { id: "book", label: "Book the Trucks", description: "Four trucks from 6:00 AM" },
        { id: "move", label: "Move", description: "Two trucks are on the road" },
        { id: "check", label: "Count Again" },
      ]}
    />
  );
}
