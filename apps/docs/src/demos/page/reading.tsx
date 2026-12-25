import { Page, PageHeader, Prose } from "@vera-ui/react";

export default function Example() {
  return (
    <Page width="reading" header={<PageHeader title="Leave Policy" />}>
      <Prose>
        <p>
          Everyone has 25 days of vacation a year, and can carry 5 over. Ask for leave at least a
          week ahead, so your team can plan around it.
        </p>
        <h2>Public Holidays</h2>
        <p>
          Public holidays don't count as leave. If you work on one, you get a day back within the
          same month.
        </p>
        <h2>When You Are Ill</h2>
        <p>
          Tell your manager before nine. From the fourth day on we need a note from your doctor.
        </p>
      </Prose>
    </Page>
  );
}
