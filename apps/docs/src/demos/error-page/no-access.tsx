import { ErrorPage } from "@vera-ui/react";

/** Stands for your server. */
const ask = () => new Promise((done) => setTimeout(done, 600));

export default function Example() {
  return (
    <ErrorPage
      headingLevel={3}
      kind="no-access"
      title="You Can't Open Payroll Yet"
      onAskForAccess={ask}
    >
      It shows what people earn. Roger Bennett decides who can see it.
    </ErrorPage>
  );
}
