import { Button, ErrorPage } from "@vera-ui/react";

export default function Example() {
  return <ErrorPage kind="not-found" actions={<Button variant="secondary">Search</Button>} />;
}
