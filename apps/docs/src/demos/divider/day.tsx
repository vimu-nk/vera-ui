import { Divider } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-3 type-body-01">
      <p>Tom Beckett approved Order 4471.</p>
      <Divider align="start">Yesterday</Divider>
      <p>Diana Holt changed the delivery to December 24.</p>
      <p>Lansdowne Traders placed the order.</p>
    </div>
  );
}
