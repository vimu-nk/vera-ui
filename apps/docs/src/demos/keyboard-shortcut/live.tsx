import { Kbd } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="type-body-01">
      Press <Kbd keys={["mod", "k"]} /> to search from any page.
    </p>
  );
}
