import { ChatCircle, Package, Question } from "@phosphor-icons/react";
import {
  AppHeader,
  AppShell,
  Container,
  KeyValueList,
  Page,
  PageHeader,
  SidePanels,
  WorkspaceTabs,
} from "@vera-ui/react";

export default function Example() {
  return (
    <AppShell
      header={<AppHeader product="Vera Works" />}
      tabs={
        <WorkspaceTabs
          label="Open Records"
          tabs={[
            { id: "4471", label: "Order 4471", icon: Package },
            { id: "4468", label: "Order 4468", icon: Package },
          ]}
          current="4471"
          onSelect={() => undefined}
          onClose={() => undefined}
        />
      }
      panels={
        <SidePanels
          width={280}
          panels={[
            { id: "help", label: "Help", icon: Question, content: "Orders leave at 4 pm." },
            {
              id: "comments",
              label: "Comments",
              icon: ChatCircle,
              count: 2,
              countLabel: "unread comments",
              content: "Tom Beckett: They want it before noon.",
            },
          ]}
        />
      }
    >
      <Page header={<PageHeader title="Order 4471" actions={[{ id: "print", label: "Print" }]} />}>
        <Container title="Delivery">
          <KeyValueList
            items={[
              { label: "Customer", value: "Lansdowne Traders" },
              { label: "Deliver To", value: "42 Baltimore Road, New York" },
            ]}
          />
        </Container>
      </Page>
    </AppShell>
  );
}
