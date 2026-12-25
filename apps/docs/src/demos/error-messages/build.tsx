import { Button, CheckboxGroup, SectionMessage } from "@vera-ui/react";
import { useState } from "react";

const MISSING = {
  happened: "So what is broken? Did I do something wrong?",
  safe: "Has the money left or not? Will people be paid twice if I press again?",
  next: "And now? Do I wait, call somebody or start again?",
};

export default function Example() {
  const [parts, setParts] = useState<string[]>(["happened", "safe", "next"]);
  const has = (part: string) => parts.includes(part);
  const questions = Object.entries(MISSING).filter(([part]) => !has(part));
  return (
    <div className="grid gap-6 md:grid-cols-[13rem_minmax(0,1fr)]">
      <CheckboxGroup
        label="Parts of the Message"
        value={parts}
        onValueChange={setParts}
        options={[
          { value: "happened", label: "What Happened" },
          { value: "safe", label: "What Is Safe" },
          { value: "next", label: "What to Do Now" },
        ]}
      />
      <div className="grid min-h-48 content-start gap-4">
        <SectionMessage
          tone="danger"
          headingLevel={4}
          title={has("happened") ? "The Bank Didn't Answer" : "Payment Failed"}
          actions={
            has("next") ? (
              <Button size="sm" variant="secondary">
                Try Again
              </Button>
            ) : undefined
          }
        >
          {has("safe") && "No money has moved, and your list is saved. "}
          {has("next") && "Try again in a few minutes."}
        </SectionMessage>
        <div aria-live="polite" className="type-body-01 text-text-secondary">
          {questions.length === 0
            ? "Nobody has to call you about this one."
            : questions.map(([part, question]) => (
                <p key={part} className="m-0">
                  {`"${question}"`}
                </p>
              ))}
        </div>
      </div>
    </div>
  );
}
