import { ErrorPage } from "@vera-ui/react";

/** Stands for loading the page again. */
const load = () => new Promise((done) => setTimeout(done, 600));

export default function Example() {
  return <ErrorPage headingLevel={3} kind="error" onRetry={load} reference="VW-7F3A-0612" />;
}
