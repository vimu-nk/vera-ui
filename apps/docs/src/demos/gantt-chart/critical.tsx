import { GanttChart } from "@vera-ui/react";
import { project, ZONE } from "../planning";

export default function Example() {
  return (
    <GanttChart label="What Decides the End" tasks={project} timeZone={ZONE} defaultCriticalPath />
  );
}
