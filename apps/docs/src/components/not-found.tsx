import { Button, Result } from "@vera-ui/react";
import type { ReactElement } from "react";

export function NotFound(): ReactElement {
  return (
    <div className="flex min-h-[calc(100dvh-var(--vera-layout-header-height))] items-center justify-center p-8">
      <Result
        status="info"
        title="This Page Isn't Here"
        actions={<Button href="/">Go to the Home Page</Button>}
      >
        It may have a new name. Search for it with Ctrl K, or start from the home page.
      </Result>
    </div>
  );
}
