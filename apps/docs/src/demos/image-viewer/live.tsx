import { Button, ImageViewer } from "@vera-ui/react";
import { useState } from "react";
import { vans } from "../pictures";

export default function Example() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Show the Damage
      </Button>
      <ImageViewer
        open={open}
        onOpenChange={setOpen}
        index={index}
        onIndexChange={setIndex}
        images={[
          {
            id: "1",
            src: vans.dent,
            alt: "Dent on the side panel, circled",
            name: "Dent",
            description: "Scott Foster, today at 8:14 AM",
          },
          {
            id: "2",
            src: vans.white,
            alt: "White van from the right side",
            name: "Right Side",
            description: "Scott Foster, today at 8:12 AM",
          },
        ]}
      />
    </>
  );
}
