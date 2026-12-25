import { ChatCircle, ClockCounterClockwise, Question } from "@phosphor-icons/react";
import {
  Container,
  KeyValueList,
  Page,
  PageHeader,
  SidePanels,
  SidePanelsProvider,
} from "@vera-ui/react";

export default function Example() {
  return (
    <SidePanelsProvider defaultOpen="help">
      <div className="flex h-dvh bg-background">
        <Page className="flex-1 overflow-y-auto" header={<PageHeader title="Order 4471" />}>
          <Container title="Delivery">
            <KeyValueList
              items={[
                { label: "Customer", value: "Lansdowne Traders" },
                { label: "Deliver To", value: "42 Baltimore Road, New York" },
              ]}
            />
          </Container>
        </Page>
        <SidePanels
          width={280}
          panels={[
            {
              id: "help",
              label: "Help",
              icon: Question,
              content:
                "An order can be changed until it is packed. After that, call the warehouse.",
            },
            {
              id: "comments",
              label: "Comments",
              icon: ChatCircle,
              count: 2,
              countLabel: "unread comments",
              content: "Tom Beckett: They want it before noon.",
            },
            {
              id: "history",
              label: "History",
              icon: ClockCounterClockwise,
              content: "Packed on December 22 by Isabel Shaw.",
            },
          ]}
        />
      </div>
    </SidePanelsProvider>
  );
}
