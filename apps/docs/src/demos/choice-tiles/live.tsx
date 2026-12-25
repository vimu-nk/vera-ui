import { Train, Truck } from "@phosphor-icons/react";
import { ChoiceTiles } from "@vera-ui/react";

export default function Example() {
  return (
    <ChoiceTiles
      label="How Should It Travel?"
      defaultValue="road"
      options={[
        {
          value: "road",
          title: "By Road",
          description: "At the door tomorrow before noon.",
          icon: Truck,
        },
        {
          value: "rail",
          title: "By Rail",
          description: "In two days, with a third of the fuel.",
          icon: Train,
        },
      ]}
    />
  );
}
