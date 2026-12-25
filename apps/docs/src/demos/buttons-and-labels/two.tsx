import { Button, SegmentedControl } from "@vera-ui/react";
import { useState } from "react";

const PAIRS = {
  names: { action: "Cancel Order", cancel: "Keep Order" },
  vague: { action: "Yes", cancel: "Cancel" },
} as const;

export default function Example() {
  const [words, setWords] = useState<keyof typeof PAIRS>("vague");
  const { action, cancel } = PAIRS[words];
  return (
    <div className="grid w-96 max-w-full gap-5">
      <SegmentedControl
        aria-label="Words on the Buttons"
        className="justify-self-start"
        value={words}
        onValueChange={(next) => setWords(next as keyof typeof PAIRS)}
        options={[
          { value: "vague", label: "Yes and Cancel" },
          { value: "names", label: "Verbs" },
        ]}
      />
      <div className="grid gap-5 rounded-overlay border border-border-subtle-01 bg-layer-01 p-5 shadow-overlay">
        <div className="grid gap-1">
          <p className="m-0 type-heading-03">Cancel Order 4471?</p>
          <p className="m-0 type-body-01 text-text-secondary">
            Beckett Motors will get an email about it.
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary">{cancel}</Button>
          <Button variant="danger">{action}</Button>
        </div>
      </div>
    </div>
  );
}
