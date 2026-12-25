import { Banner } from "@vera-ui/react";

export default function Example() {
  return (
    <div>
      <Banner tone="danger">Payments are paused.</Banner>
      <Banner tone="warning">Your trial ends soon.</Banner>
      <Banner tone="info">We have a new expense form.</Banner>
    </div>
  );
}
