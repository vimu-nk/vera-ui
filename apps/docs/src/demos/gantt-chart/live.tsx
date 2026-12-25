import { GanttChart } from "@vera-ui/react";
import { useState } from "react";
import { project, ZONE } from "../planning";

export default function Example() {
  const [tasks, setTasks] = useState(project);
  return (
    <GanttChart
      label="New Payroll System"
      tasks={tasks}
      timeZone={ZONE}
      onChange={(changes) =>
        setTasks(
          tasks.map((task) => {
            const move = changes.find((change) => change.task.id === task.id);
            return move ? { ...task, start: move.start, end: move.end } : task;
          }),
        )
      }
    />
  );
}
