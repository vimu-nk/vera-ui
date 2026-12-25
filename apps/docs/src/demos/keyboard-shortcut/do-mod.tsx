import { Kbd } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="type-body-01">
      Press <Kbd keys={["mod", "enter"]} /> to send.
    </p>
  );
}
