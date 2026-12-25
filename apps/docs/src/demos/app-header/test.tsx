import { AccountMenu, AppHeader } from "@vera-ui/react";

export default function Example() {
  return (
    <AppHeader
      skipTo={null}
      product="Vera Works"
      environment={{ label: "Training", tone: "warning" }}
      account={<AccountMenu name="Nicole Parker" />}
    />
  );
}
