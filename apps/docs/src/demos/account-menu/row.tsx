import { AccountMenu } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="w-60">
      <AccountMenu variant="row" name="Nicole Parker" email="Payroll" onSignOut={() => undefined} />
    </div>
  );
}
