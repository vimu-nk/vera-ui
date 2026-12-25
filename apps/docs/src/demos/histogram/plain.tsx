import { Histogram } from "@vera-ui/react";
import { scores } from "../business";

export default function Example() {
  return <Histogram label="Math Scores" values={scores} noun={["student", "students"]} />;
}
