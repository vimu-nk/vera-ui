import { Meter, type MeterLimit } from "@vera-ui/react";

const limits: MeterLimit[] = [
  { from: 75, tone: "warning", label: "Filling Up" },
  { from: 90, tone: "danger", label: "Almost Full" },
];

export default function Example() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      <Meter label="Finance Folder" value={41} limits={limits} />
      <Meter label="Photos" value={82} limits={limits} />
      <Meter
        label="Pay Stub Archive"
        value={96}
        limits={limits}
        description="Uploads stop when it is full."
      />
      <Meter
        label="Battery of Scanner 12"
        value={14}
        limits={[{ below: 20, tone: "danger", label: "Charge Soon" }]}
      />
    </div>
  );
}
