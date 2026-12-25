import { FileList, Lozenge } from "@vera-ui/react";
import { vans } from "../pictures";

export default function Example() {
  return (
    <FileList
      label="Files of Delivery Van 4"
      className="w-[28rem] max-w-full"
      onRemove={() => undefined}
      files={[
        {
          id: "1",
          name: "Insurance OSM-9423 2027.pdf",
          size: 284_000,
          date: "2026-12-02T09:40:00-05:00",
          by: "Grace Oakley",
          end: <Lozenge tone="success">Signed</Lozenge>,
        },
        {
          id: "2",
          name: "Side Panel.svg",
          href: vans.dent,
          thumbnail: vans.dent,
          type: "image/svg+xml",
          size: 3_200,
          date: "2026-12-04T08:14:00-05:00",
          by: "Scott Foster",
        },
      ]}
    />
  );
}
