import { Button, Field, TextInput, useUnsavedChanges } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [note, setNote] = useState("");
  const [page, setPage] = useState("Leave Request");
  const confirmLeave = useUnsavedChanges(note !== "");
  const go = async (to: string) => {
    if (!(await confirmLeave())) return;
    setNote("");
    setPage(to);
  };
  return (
    <div className="grid w-72 max-w-full gap-4">
      <div className="flex gap-2">
        <Button size="sm" variant="ghost" onClick={() => go("Leave Request")}>
          Leave Request
        </Button>
        <Button size="sm" variant="ghost" onClick={() => go("My Shifts")}>
          My Shifts
        </Button>
      </div>
      {page === "My Shifts" ? (
        <p className="type-body-01">You work on Monday and Tuesday.</p>
      ) : (
        <Field label="Reason" description="Write something, and then go to My Shifts.">
          <TextInput value={note} onValueChange={setNote} />
        </Field>
      )}
    </div>
  );
}
