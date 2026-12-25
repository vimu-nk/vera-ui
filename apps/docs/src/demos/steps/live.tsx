import { Steps } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [current, setCurrent] = useState("pay");
  return (
    <Steps
      aria-label="New Employee"
      className="w-[36rem] max-w-full"
      current={current}
      onStepSelect={setCurrent}
      selectable="any"
      steps={[
        { id: "person", label: "Person" },
        { id: "job", label: "Job" },
        { id: "pay", label: "Pay Details" },
        { id: "check", label: "Check" },
      ]}
    />
  );
}
