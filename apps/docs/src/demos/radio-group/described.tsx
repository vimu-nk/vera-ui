import { RadioGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <RadioGroup
      label="Who Can See This Report?"
      defaultValue="team"
      options={[
        {
          value: "me",
          label: "Only Me",
          description: "Nobody else finds it, not even in the search.",
        },
        { value: "team", label: "My Team", description: "Seven people in Finance." },
        { value: "all", label: "Everybody", description: "All 212 people at Vera Works." },
      ]}
    />
  );
}
