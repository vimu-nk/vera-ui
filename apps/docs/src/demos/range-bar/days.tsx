import { ChartFrame, RangeBar } from "@vera-ui/react";

export default function Example() {
  return (
    <ChartFrame title="Exam Season">
      <RangeBar
        items={[
          { label: "Enrollment", from: "2027-01-04", to: "2027-01-22" },
          { label: "Written Exams", from: "2027-02-01", to: "2027-02-19" },
          { label: "Practicals", from: "2027-02-15", to: "2027-03-05" },
          { label: "Marking", from: "2027-02-22", to: "2027-03-26" },
        ]}
      />
    </ChartFrame>
  );
}
