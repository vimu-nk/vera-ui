import { ShowMoreList } from "@vera-ui/react";

const files = [
  "Contract",
  "Pay Stub November",
  "Pay Stub October",
  "Pay Stub September",
  "Staff Handbook",
  "Parking Permit",
  "Training Record",
];

export default function Example() {
  return (
    <div className="w-72 type-body-01">
      <ShowMoreList label="Documents" noun="Documents" initial={3} listClassName="grid gap-2">
        {files.map((file) => (
          <span key={file}>{file}</span>
        ))}
      </ShowMoreList>
    </div>
  );
}
