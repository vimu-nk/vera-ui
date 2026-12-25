import { Note } from "@phosphor-icons/react";
import {
  Container,
  Page,
  PageHeader,
  SidePanels,
  SidePanelsProvider,
  useSidePanels,
} from "@vera-ui/react";

function Order() {
  const panels = useSidePanels();
  return (
    <Page
      className="flex-1"
      header={
        <PageHeader
          title="Order 4471"
          actions={[{ id: "notes", label: "Notes", onClick: () => panels?.toggle("notes") }]}
        />
      }
    >
      <Container title="Customer">Lansdowne Traders, New York</Container>
    </Page>
  );
}

export default function Example() {
  return (
    <SidePanelsProvider>
      <div className="flex h-dvh bg-background">
        <Order />
        <SidePanels
          width={280}
          panels={[
            {
              id: "notes",
              label: "Notes",
              icon: Note,
              content: "Ring the bell twice. The dog is friendly.",
            },
          ]}
        />
      </div>
    </SidePanelsProvider>
  );
}
