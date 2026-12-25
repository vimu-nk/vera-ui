import { Link } from "@vera-ui/react";

export default function Example() {
  return (
    <p className="max-w-96 type-body-01">
      Tax tables come from the{" "}
      <Link href="https://www.irs.gov" external>
        Inland Revenue Department
      </Link>
      .
    </p>
  );
}
