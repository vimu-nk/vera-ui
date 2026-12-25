import { ProportionBar } from "@vera-ui/react";

export default function Example() {
  return (
    <ProportionBar
      label="Exam Results"
      parts={[
        { label: "Passed", value: 212, color: "success" },
        { label: "Resit", value: 31, color: "warning" },
        { label: "Failed", value: 13, color: "danger" },
      ]}
      className="w-[28rem] max-w-full"
    />
  );
}
