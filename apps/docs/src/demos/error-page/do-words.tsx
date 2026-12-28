import { ErrorPage } from "@vera-ui/react";

export default function Example() {
  return (
    <ErrorPage kind="no-access" title="You Can't Open Payroll Yet">
      Roger Bennett decides who can see it.
    </ErrorPage>
  );
}
