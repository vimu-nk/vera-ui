import { ChangeList } from "@vera-ui/react";

export default function Example() {
  return (
    <ChangeList
      className="w-[30rem] max-w-full"
      changes={[
        {
          label: "Delivery Note",
          before: "Ring twice and leave the parcel at the front door.",
          after: "Ring twice and leave the parcel with the neighbor at number 12.",
        },
      ]}
    />
  );
}
