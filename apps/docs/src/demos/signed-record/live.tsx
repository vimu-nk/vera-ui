import { SignedRecord } from "@vera-ui/signature";
import { inkOf } from "../ink";

export default function Example() {
  return (
    <SignedRecord
      record={{
        signature: inkOf(),
        name: "Roger Shaw",
        role: "Store Keeper, Albany Branch",
        signedAt: "2026-12-23T09:42:00-05:00",
        statement:
          "I received 33 of 34 pieces of order PO-2281 in good order. One desk lamp was missing.",
      }}
      facts={[{ label: "Order", value: "PO-2281" }]}
      timeZone="America/New_York"
      className="w-120 max-w-full"
    />
  );
}
