import { FormattedValue, Person, SectionMessage, WorkQueue } from "@vera-ui/react";

const claims = [
  { id: "1", name: "Scott Foster", what: "Tire Repair on the Road", amount: 84.5, note: "" },
  {
    id: "2",
    name: "Isabel Shaw",
    what: "Dinner With Beckett Motors",
    amount: 212,
    note: "This is $62 over the limit for four people.",
  },
  { id: "3", name: "Tom Beckett", what: "Train to Albany", amount: 46.8, note: "" },
];

export default function Example() {
  return (
    <WorkQueue
      label="Expense Claims"
      items={claims}
      itemId={(claim) => claim.id}
      itemTitle={(claim) => claim.what}
      actions={[
        {
          id: "approve",
          label: "Approve",
          done: "Approved",
          kind: "main",
          shortcut: "a",
          onRun: () => undefined,
        },
        {
          id: "decline",
          label: "Decline",
          done: "Declined",
          kind: "danger",
          shortcut: "d",
          onRun: () => undefined,
        },
      ]}
      onUndo={() => undefined}
    >
      {(claim) => (
        <>
          <Person name={claim.name} />
          <p className="type-heading-05">
            <FormattedValue value={claim.amount} type="currency" />
          </p>
          {claim.note && <SectionMessage tone="warning">{claim.note}</SectionMessage>}
        </>
      )}
    </WorkQueue>
  );
}
