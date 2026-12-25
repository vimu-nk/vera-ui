import { Steps } from "@vera-ui/react";

export default function Example() {
  return (
    <Steps
      aria-label="Claim"
      className="w-[32rem] max-w-full"
      current="send"
      steps={[
        { id: "trip", label: "Trip" },
        { id: "receipts", label: "Receipts", error: true, description: "One can't be read" },
        { id: "send", label: "Send" },
      ]}
    />
  );
}
