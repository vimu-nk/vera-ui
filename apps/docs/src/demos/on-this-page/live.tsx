import { OnThisPage } from "@vera-ui/react";

export default function Example() {
  return (
    <OnThisPage
      title="In This Guide"
      display="list"
      items={[
        { id: "when-to-use-it", label: "When to Use It" },
        { id: "how-it-works", label: "How It Works" },
        { id: "settings", label: "Settings" },
      ]}
    />
  );
}
