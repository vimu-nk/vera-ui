import { ProgressBar } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-center gap-6">
      <ProgressBar shape="ring" hideLabel label="Training" value={40} />
      <ProgressBar shape="ring" hideLabel label="Training" value={75} />
      <ProgressBar shape="ring" hideLabel label="Training" value={100} status="success" />
    </div>
  );
}
