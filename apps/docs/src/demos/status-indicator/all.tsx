import { StatusIndicator } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid grid-cols-2 gap-x-10 gap-y-3 md:grid-cols-3">
      <StatusIndicator status="success">Running</StatusIndicator>
      <StatusIndicator status="in-progress">Starting</StatusIndicator>
      <StatusIndicator status="pending">Waiting</StatusIndicator>
      <StatusIndicator status="warning">Too Warm</StatusIndicator>
      <StatusIndicator status="danger">Failed</StatusIndicator>
      <StatusIndicator status="stopped">Stopped</StatusIndicator>
      <StatusIndicator status="info">Being Serviced</StatusIndicator>
      <StatusIndicator status="neutral">Not in Use</StatusIndicator>
      <StatusIndicator status="discovery">New</StatusIndicator>
    </div>
  );
}
