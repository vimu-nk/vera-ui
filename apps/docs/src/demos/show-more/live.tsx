import { ShowMore } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="w-96 max-w-full type-body-01">
      <ShowMore lines={3}>
        The press stopped twice during the night shift, at 1:40 AM and again at 3:15 AM. Both times
        the pressure had fallen below 80 bar. We changed the seal on the pump, filled in new oil and
        ran it for an hour without a part. It held 120 bar all the time. The old seal was dry and
        had a crack of about four millimeters. We ordered two more, because Press 12 has the same
        age.
      </ShowMore>
    </div>
  );
}
