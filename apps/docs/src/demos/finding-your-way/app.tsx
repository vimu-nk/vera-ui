import { House, Package, Users } from "@phosphor-icons/react";
import {
  AppHeader,
  AppShell,
  Breadcrumbs,
  Container,
  ItemList,
  type NavSection,
  Page,
  PageHeader,
  SideNavigation,
  SkeletonText,
  TabNavigation,
} from "@vera-ui/react";
import { usePathname } from "your-router";

const sections: NavSection[] = [
  {
    id: "work",
    items: [
      { id: "/home", label: "Home", href: "/home", icon: House },
      { id: "/people", label: "People", href: "/people", icon: Users },
      { id: "/orders", label: "Orders", href: "/orders", icon: Package, count: 4 },
    ],
  },
];
const tabs = [
  { id: "/people/diana", label: "Overview", href: "/people/diana" },
  { id: "/people/diana/pay", label: "Pay", href: "/people/diana/pay" },
  { id: "/people/diana/leave", label: "Leave", href: "/people/diana/leave", count: 2 },
];

export default function Example() {
  const path = usePathname("/people/diana");
  const area = `/${path.split("/")[1]}`;
  const record = path.startsWith("/people/diana");
  return (
    <AppShell
      pageKey={record ? "/people/diana" : path}
      header={<AppHeader product="Vera Works" />}
      navigation={<SideNavigation label="Vera Works" sections={sections} current={area} />}
    >
      <Page
        header={
          record ? (
            <PageHeader
              breadcrumbs={
                <Breadcrumbs
                  items={[{ label: "People", href: "/people" }, { label: "Diana Holt" }]}
                />
              }
              title="Diana Holt"
              tabs={<TabNavigation aria-label="About Diana" current={path} items={tabs} />}
            />
          ) : (
            <PageHeader
              title={area === "/home" ? "Home" : area === "/people" ? "People" : "Orders"}
            />
          )
        }
      >
        {record ? (
          <Container title={tabs.find(({ id }) => id === path)?.label}>
            <SkeletonText lines={5} />
          </Container>
        ) : (
          <Container title="Recently Opened" padding="none">
            <ItemList
              label="Recently Opened"
              items={[
                {
                  id: "1",
                  title: "Diana Holt",
                  description: "Driver, Albany",
                  href: "/people/diana",
                },
              ]}
            />
          </Container>
        )}
      </Page>
    </AppShell>
  );
}
