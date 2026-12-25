import { ChoiceTiles } from "@vera-ui/react";

export default function Example() {
  return (
    <ChoiceTiles
      label="Room"
      defaultValue="small"
      options={[
        { value: "small", title: "Harbor", description: "6 seats" },
        { value: "large", title: "Garden", description: "Lovely and bright" },
      ]}
    />
  );
}
