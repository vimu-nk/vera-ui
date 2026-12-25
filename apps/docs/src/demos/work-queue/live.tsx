import { KeyValueList, Person, WorkQueue } from "@vera-ui/react";

const requests = [
  { id: "1", name: "Diana Holt", from: "January 4", to: "January 8", days: 5, left: 11 },
  { id: "2", name: "Tom Beckett", from: "January 6", to: "January 7", days: 2, left: 3 },
  { id: "3", name: "Megan Ingram", from: "January 18", to: "January 18", days: 1, left: 9 },
];

export default function Example() {
  return (
    <WorkQueue
      label="Leave Requests"
      items={requests}
      itemId={(item) => item.id}
      itemTitle={(item) => `${item.name}, Vacation`}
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
      {(item) => (
        <>
          <Person name={item.name} description={`${item.left} days left this year`} />
          <KeyValueList
            columns={3}
            items={[
              { label: "From", value: item.from },
              { label: "To", value: item.to },
              { label: "Working Days", value: item.days },
            ]}
          />
        </>
      )}
    </WorkQueue>
  );
}
