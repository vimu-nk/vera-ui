import { Container, ItemList } from "@vera-ui/react";

export default function Example() {
  return (
    <Container title="Leave Requests" count={2} padding="none" className="w-96 max-w-full">
      <ItemList
        label="Leave Requests"
        items={[
          { id: "1", title: "Nicole Parker", description: "December 28 to 30", href: "/leave/1" },
          { id: "2", title: "Tom Beckett", description: "January 4 to 8", href: "/leave/2" },
        ]}
      />
    </Container>
  );
}
