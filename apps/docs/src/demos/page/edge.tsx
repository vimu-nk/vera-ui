import { Page, PageHeader } from "@vera-ui/react";

export default function Example() {
  return (
    <Page width="edge" fill header={<PageHeader title="Lesson 4: Reading a Balance Sheet" />}>
      <div className="flex min-h-64 flex-1 items-center justify-center bg-background-inverse text-text-inverse">
        The Video
      </div>
    </Page>
  );
}
