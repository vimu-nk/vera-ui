import { Avatar, Button, Container, ItemList } from "@vera-ui/react";

const requests = [
  { id: "1", name: "Nicole Parker", days: "3 days, from December 28" },
  { id: "2", name: "Arthur Reed", days: "1 day, December 31" },
  { id: "3", name: "Grace Oakley", days: "5 days, from January 4" },
];

export default function Example() {
  return (
    <Container
      title="Leave Requests"
      count={requests.length}
      actions={<Button size="sm">Approve All</Button>}
      padding="none"
      className="w-96 max-w-full"
    >
      <ItemList
        label="Leave Requests"
        items={requests.map(({ id, name, days }) => ({
          id,
          title: name,
          description: days,
          start: <Avatar name={name} decorative />,
        }))}
      />
    </Container>
  );
}
