import { Button, ErrorPage } from "@vera-ui/react";

export default function Example() {
  return (
    <ErrorPage
      headingLevel={2}
      kind="not-found"
      actions={<Button variant="secondary">Search</Button>}
    />
  );
}
