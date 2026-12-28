import { ErrorPage } from "@vera-ui/react";

const minutes = (count: number) => new Date(Date.now() + count * 60_000);

export default function Example() {
  return (
    <ErrorPage headingLevel={3} kind="maintenance" from={minutes(-70)} until={minutes(50)}>
      We are moving to faster servers. Everything you saved is safe.
    </ErrorPage>
  );
}
