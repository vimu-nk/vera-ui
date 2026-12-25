import { SetupChecklist } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [done, setDone] = useState<string[]>([]);
  const finish = (id: string) => () => setDone([...done, id]);
  return (
    <div className="mx-auto max-w-xl">
      <SetupChecklist
        title="Pay Your First Salary"
        tasks={[
          {
            id: "people",
            title: "Add Your Employees",
            description: "From a spreadsheet, or one by one.",
            time: "5 min",
            done: done.includes("people"),
            action: { label: "Import Employees", onClick: finish("people") },
          },
          {
            id: "bank",
            title: "Connect Your Bank",
            description: "We can only pay out what you approve.",
            time: "3 min",
            done: done.includes("bank"),
            action: { label: "Connect a Bank", onClick: finish("bank") },
          },
          {
            id: "pay",
            title: "Run a Trial Payroll",
            description: "Nothing is paid. You see every pay stub first.",
            done: done.includes("pay"),
            action: { label: "Start the Trial", onClick: finish("pay") },
          },
        ]}
        onFinish={() => setDone([])}
      />
    </div>
  );
}
