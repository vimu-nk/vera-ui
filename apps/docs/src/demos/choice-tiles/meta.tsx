import { ChoiceTiles } from "@vera-ui/react";

export default function Example() {
  return (
    <ChoiceTiles
      label="Shift on Saturday"
      defaultValue="early"
      options={[
        {
          value: "early",
          title: "Early",
          description: "6:00 AM to 2:00 PM",
          meta: "4 places left",
        },
        { value: "late", title: "Late", description: "2:00 PM to 10:00 PM", meta: "1 place left" },
        {
          value: "night",
          title: "Night",
          description: "10:00 PM to 6:00 AM",
          meta: "Full",
          disabled: true,
        },
      ]}
    />
  );
}
