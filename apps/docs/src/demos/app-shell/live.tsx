import { House, Package, Users } from "@phosphor-icons/react";
import {
  AccountMenu,
  AppHeader,
  AppShell,
  BottomNavigation,
  Container,
  ItemList,
  type NavSection,
  Page,
  PageHeader,
  SideNavigation,
} from "@vera-ui/react";
import { usePathname } from "your-router";

const sections: NavSection[] = [
  {
    id: "work",
    items: [
      { id: "/home", label: "Home", href: "/home", icon: House },
      { id: "/orders", label: "Orders", href: "/orders", icon: Package, count: 4 },
      { id: "/people", label: "People", href: "/people", icon: Users },
    ],
  },
];

export default function Example() {
  const path = usePathname();
  return (
    <AppShell
      pageKey={path}
      header={
        <AppHeader
          product="Vera Works"
          account={<AccountMenu name="Nicole Parker" email="nicole@vera-works.example" />}
        />
      }
      navigation={<SideNavigation label="Vera Works" sections={sections} current={path} />}
      bottomNavigation={
        <BottomNavigation
          current={path}
          items={[
            { id: "/home", label: "Home", icon: House, href: "/home" },
            { id: "/orders", label: "Orders", icon: Package, href: "/orders" },
            { id: "/people", label: "People", icon: Users, href: "/people" },
          ]}
        />
      }
    >
      <Page
        header={
          <PageHeader
            title="Orders"
            description="Four need you today."
            action={{ id: "new", label: "New Order" }}
          />
        }
      >
        <Container title="Waiting for You" padding="none">
          <ItemList
            label="Waiting for You"
            items={[
              { id: "4471", title: "Lansdowne Traders", description: "Order 4471, 12 chairs" },
              { id: "4468", title: "Beckett Motors", description: "Order 4468, brake pads" },
              { id: "4465", title: "Blue Harbor Hotels", description: "Order 4465, 40 lamps" },
              { id: "4460", title: "Orchid Print House", description: "Order 4460, paper" },
            ]}
          />
        </Container>
      </Page>
    </AppShell>
  );
}
