import { Bell } from "@phosphor-icons/react";
import { AccountMenu, AppHeader, AppHeaderAction } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="w-[44rem] max-w-full">
      <AppHeader
        skipTo={null}
        product="Vera Works"
        search={{ onOpen: () => undefined, placeholder: "Search or jump to" }}
        actions={
          <AppHeaderAction
            icon={Bell}
            label="Notifications"
            count={3}
            countLabel="unread notifications"
          />
        }
        account={<AccountMenu name="Nicole Parker" email="nicole@vera-works.example" />}
      />
    </div>
  );
}
