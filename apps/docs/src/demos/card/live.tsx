import { Card, KeyValueList, Lozenge } from "@vera-ui/react";
import { vans } from "../pictures";

export default function Example() {
  return (
    <div className="w-72">
      <Card
        eyebrow="OSM-9423"
        title="Delivery Van 4"
        image={vans.blue}
        href="/vehicles/4"
        status={<Lozenge tone="warning">Service Due</Lozenge>}
        footer="Checked today at 8:12 AM"
      >
        <KeyValueList
          layout="beside"
          items={[
            { label: "Driver", value: "Scott Foster" },
            { label: "Depot", value: "Providence" },
          ]}
        />
      </Card>
    </div>
  );
}
