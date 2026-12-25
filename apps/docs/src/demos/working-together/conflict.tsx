import { Button, EditConflict } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Save Employee</Button>
      <EditConflict
        open={open}
        onOpenChange={setOpen}
        person={{ name: "Arthur Reed" }}
        savedAt={new Date(Date.now() - 4 * 60_000)}
        fields={[
          {
            id: "job",
            label: "Job Title",
            before: "Driver",
            mine: "Lead Driver",
            theirs: "Driver, Nights",
          },
        ]}
        onResolve={() => setOpen(false)}
      />
    </>
  );
}
