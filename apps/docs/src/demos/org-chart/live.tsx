import { OrgChart } from "@vera-ui/react";
import { company } from "../planning";

export default function Example() {
  return <OrgChart label="Vera Works" people={company} maxHeight={460} />;
}
