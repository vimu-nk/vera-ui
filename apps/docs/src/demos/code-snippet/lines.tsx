import { CodeSnippet } from "@vera-ui/react";

export default function Example() {
  return (
    <CodeSnippet
      title="settings.json"
      language="JSON"
      lineNumbers
      highlightLines={[3]}
      maxLines={5}
      className="w-96 max-w-full"
      code={`{
  "company": "Vera Works",
  "payday": 25,
  "currency": "USD",
  "timeZone": "America/New_York",
  "weekStartsOn": "monday",
  "language": "en-US"
}`}
    />
  );
}
