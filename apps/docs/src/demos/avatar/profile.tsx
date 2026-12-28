import { Avatar } from "@vera-ui/react";
import { faces } from "../pictures";

export default function Example() {
  return (
    <div className="flex items-center gap-4">
      <Avatar name="Nicole Parker" image={faces.nicole} size="3xl" presence="online" decorative />
      <div>
        <p className="type-heading-03 text-text-primary">Nicole Parker</p>
        <p className="type-body-01 text-text-secondary">Payroll Manager, Albany</p>
      </div>
    </div>
  );
}
