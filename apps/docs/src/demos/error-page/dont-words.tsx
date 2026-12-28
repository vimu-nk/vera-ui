import { ErrorPage } from "@vera-ui/react";

export default function Example() {
  return (
    <ErrorPage kind="no-access" title="Error 403: Forbidden">
      Contact your administrator.
    </ErrorPage>
  );
}
