import { SectionMessage } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-3">
      <SectionMessage tone="info" title="New Pay Grades Start in January">
        Contracts signed before then keep the old ones.
      </SectionMessage>
      <SectionMessage tone="success" title="The Audit Is Finished">
        Nothing is left for you to answer.
      </SectionMessage>
      <SectionMessage tone="warning" title="Bay 3 Is Fully Booked">
        New repairs go to Bay 4 until Monday.
      </SectionMessage>
      <SectionMessage tone="danger" title="The Bank Refused 2 Payments">
        Check the account numbers and send them again.
      </SectionMessage>
    </div>
  );
}
