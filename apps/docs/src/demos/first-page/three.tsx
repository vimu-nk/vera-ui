import { Avatar, Button, Container, EmptyState, ItemList, useToast } from "@vera-ui/react";
import { useState } from "react";

const everyone = [
  { id: "1", name: "Nicole Parker", days: "3 days, from December 28" },
  { id: "2", name: "Arthur Reed", days: "1 day, December 31" },
  { id: "3", name: "Grace Oakley", days: "5 days, from January 4" },
];

export default function Example() {
  const [requests, setRequests] = useState(everyone);
  const toast = useToast();

  const approve = (ids: string[]) => {
    const before = requests;
    setRequests(requests.filter(({ id }) => !ids.includes(id)));
    toast.success(ids.length === 1 ? "Leave Approved" : "All Leave Approved", {
      action: { label: "Undo", onClick: () => setRequests(before) },
    });
  };

  return (
    <Container
      title="Leave Requests"
      count={requests.length}
      actions={
        <Button
          size="sm"
          disabled={!requests.length}
          onClick={() => approve(requests.map(({ id }) => id))}
        >
          Approve All
        </Button>
      }
      padding="none"
      className="w-96 max-w-full"
    >
      <ItemList
        label="Leave Requests"
        empty={
          <EmptyState kind="all-done" size="sm" title="Nobody Is Waiting">
            New requests show up here by themselves.
          </EmptyState>
        }
        items={requests.map(({ id, name, days }) => ({
          id,
          title: name,
          description: days,
          start: <Avatar name={name} decorative />,
          end: (
            <Button
              size="sm"
              variant="secondary"
              aria-label={`Approve ${name}`}
              onClick={() => approve([id])}
            >
              Approve
            </Button>
          ),
        }))}
      />
    </Container>
  );
}
