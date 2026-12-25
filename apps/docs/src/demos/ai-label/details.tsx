import { AiLabel, Button } from "@vera-ui/react";

export default function Example() {
  return (
    <AiLabel
      title="Forecast by AI"
      explanation="Works out January's overtime from the last three winters. It doesn't know about the new shift plan."
      details={[
        { label: "Made From", value: "2,160 timesheets" },
        { label: "Made On", value: "December 23, 2026" },
      ]}
      actions={
        <Button size="sm" variant="secondary">
          Use Last Year Instead
        </Button>
      }
    />
  );
}
