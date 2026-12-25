import { Banner } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-3">
      <Banner tone="info">The new expense form is ready to try.</Banner>
      <Banner tone="warning" title="6 Days Left">
        Your trial ends on December 30.
      </Banner>
      <Banner tone="danger" title="Payments Are Paused">
        The bank connection has expired. Sign in to the bank again.
      </Banner>
    </div>
  );
}
