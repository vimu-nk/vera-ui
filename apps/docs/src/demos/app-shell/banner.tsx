import { AppHeader, AppShell, Banner, Container, Page, PageHeader } from "@vera-ui/react";

export default function Example() {
  return (
    <AppShell
      banner={
        <Banner tone="warning">
          Vera Works is closed for maintenance on Sunday from 2 to 4 am.
        </Banner>
      }
      header={<AppHeader product="Vera Works" />}
    >
      <Page header={<PageHeader title="Payroll" description="December, 214 people." />}>
        <Container title="Next Step">Check the overtime, and then approve.</Container>
      </Page>
    </AppShell>
  );
}
