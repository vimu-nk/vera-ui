import { CodeSnippet } from "@vera-ui/react";

export default function Example() {
  return (
    <CodeSnippet
      title="Example Request"
      language="Shell"
      className="w-[32rem] max-w-full"
      code={`curl https://api.vera-works.example/orders/4471 \\
  -H "Authorization: Bearer YOUR_KEY"`}
    />
  );
}
