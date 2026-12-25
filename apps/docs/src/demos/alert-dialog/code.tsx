import { Button, confirm } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [answer, setAnswer] = useState("");
  const ask = async () => {
    const yes = await confirm({
      title: "Archive 3 Reports?",
      description: "You can still search for them, and they stop updating.",
      actionLabel: "Archive Reports",
      tone: "default",
    });
    setAnswer(yes ? "They are archived." : "Nothing changed.");
  };
  return (
    <div className="flex items-center gap-4">
      <Button variant="secondary" onClick={ask}>
        Archive Reports
      </Button>
      <output className="type-body-01">{answer}</output>
    </div>
  );
}
