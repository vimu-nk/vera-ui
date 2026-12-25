import { Page, PageHeader, Prose, ResizablePanels } from "@vera-ui/react";

export default function Example() {
  return (
    <Page fill header={<PageHeader title="Terms" />}>
      <ResizablePanels
        className="min-h-0 flex-1 rounded-container border border-border-subtle-01"
        label="Old Version"
        start={
          <Prose className="p-4">
            <h2>2025</h2>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <p key={n}>
                {n}. Goods stay ours until they are paid in full. Tell us within 7 days.
              </p>
            ))}
          </Prose>
        }
        end={
          <Prose className="p-4">
            <h2>2026</h2>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <p key={n}>
                {n}. Goods stay ours until they are paid in full. Tell us within 14 days.
              </p>
            ))}
          </Prose>
        }
      />
    </Page>
  );
}
