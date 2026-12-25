import { SetupChecklist } from "@vera-ui/react";
import { useState } from "react";

const setup = [
  {
    id: "company",
    title: "Add Your Company Details",
    description: "Your name and address on invoices and pay stubs.",
    label: "Edit Details",
  },
  {
    id: "people",
    title: "Add Your First Employees",
    description: "Type them in, or import them all from a spreadsheet.",
    time: "5 min",
    label: "Import Employees",
  },
  {
    id: "bank",
    title: "Connect Your Bank",
    description: "So salaries are paid straight from here.",
    time: "3 min",
    label: "Connect a Bank",
  },
];

export default function Example() {
  const [done, setDone] = useState(["company"]);
  return (
    <div className="w-[36rem] max-w-full">
      <SetupChecklist
        title="Set Up Vera Works"
        tasks={setup.map(({ label, ...task }) => ({
          ...task,
          done: done.includes(task.id),
          action: { label, onClick: () => setDone([...done, task.id]) },
        }))}
        onFinish={() => setDone([])}
      />
    </div>
  );
}
