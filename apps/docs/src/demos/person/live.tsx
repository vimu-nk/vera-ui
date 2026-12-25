import { Person } from "@vera-ui/react";
import { faces } from "../pictures";

export default function Example() {
  return (
    <Person
      name="Nicole Parker"
      description="Payroll Officer"
      image={faces.nicole}
      presence="online"
    />
  );
}
