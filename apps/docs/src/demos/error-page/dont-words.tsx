import { ErrorPage } from "@vera-ui/react";

export default function Example() {
  return (
    <ErrorPage headingLevel={3} kind="no-access" title="Error 403: Forbidden">
      Contact your administrator.
    </ErrorPage>
  );
}
