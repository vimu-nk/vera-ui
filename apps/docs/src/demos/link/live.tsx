import { Link } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="max-w-96 type-body-01">
      Your pay stub for December is ready. If a number looks wrong, read{" "}
      <Link href="/components/button">how overtime is worked out</Link> or write to the payroll
      team.
    </p>
  );
}
