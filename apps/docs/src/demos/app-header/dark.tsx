import { AccountMenu, AppHeader } from "@vera-ui/react";

export default function Example() {
  return (
    <AppHeader
      theme="dark"
      skipTo={null}
      product="Vera Works"
      account={<AccountMenu name="Nicole Parker" />}
    />
  );
}
