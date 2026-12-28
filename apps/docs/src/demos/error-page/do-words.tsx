import { ErrorPage } from "@vera-ui/react";

export default function Example() {
  return (
    <ErrorPage headingLevel={3} kind="no-access" title="You Can't Open Payroll Yet">
      Roger Bennett decides who can see it.
    </ErrorPage>
  );
}
