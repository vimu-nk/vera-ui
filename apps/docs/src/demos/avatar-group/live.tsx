import { AvatarGroup } from "@vera-ui/react";
import { faces } from "../pictures";

export default function Example() {
  return (
    <AvatarGroup
      label="Assigned To"
      size="lg"
      people={[
        { name: "Nicole Parker", image: faces.nicole, description: "Payroll Officer" },
        { name: "Tom Beckett", image: faces.tom, description: "Line Manager" },
        { name: "Grace Oakley", image: faces.grace, description: "HR Partner" },
        { name: "Arthur Reed", description: "Accountant" },
        { name: "Alice Whitman", description: "Recruiter" },
        { name: "Scott Foster", description: "Driver" },
      ]}
    />
  );
}
