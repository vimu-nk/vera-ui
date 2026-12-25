import { ImageGallery } from "@vera-ui/react";
import { vans } from "../pictures";

export default function Example() {
  return (
    <ImageGallery
      label="Vehicle Photos"
      max={4}
      images={[
        {
          id: "1",
          src: vans.white,
          alt: "White van from the right side in Bay 3",
          name: "Right Side",
        },
        { id: "2", src: vans.dent, alt: "Dent on the side panel, circled", name: "Dent" },
        { id: "3", src: vans.blue, alt: "Blue van in Bay 4", name: "Bay 4" },
        { id: "4", src: vans.red, alt: "Red van parked at night", name: "At Night" },
        { id: "5", src: vans.cream, alt: "Cream van in the yard", name: "In the Yard" },
      ]}
    />
  );
}
