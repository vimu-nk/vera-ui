import { Drop, Lightbulb, Tire } from "@phosphor-icons/react";
import { ChoiceTiles } from "@vera-ui/react";

export default function Example() {
  return (
    <ChoiceTiles
      type="multiple"
      label="What Did You Check?"
      defaultValue={["tires"]}
      options={[
        { value: "tires", title: "Tires", icon: Tire },
        { value: "lights", title: "Lights", icon: Lightbulb },
        { value: "oil", title: "Oil", icon: Drop },
      ]}
    />
  );
}
