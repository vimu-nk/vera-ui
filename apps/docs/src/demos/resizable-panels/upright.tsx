import { Prose, ResizablePanels } from "@vera-ui/react";

export default function Example() {
  return (
    <ResizablePanels
      className="h-80 rounded-container border border-border-subtle-01 bg-layer-01"
      direction="vertical"
      sized="end"
      collapsible
      label="History"
      defaultSize={130}
      minStart={100}
      minEnd={90}
      start={
        <Prose className="p-4">
          <h3>Delivery Note</h3>
          <p>The first six chairs arrive on December 21. The rest follow on December 28.</p>
        </Prose>
      }
      end={
        <Prose className="p-4">
          <p>Packed by Isabel Shaw on December 20. Checked by Kevin Mason.</p>
        </Prose>
      }
    />
  );
}
