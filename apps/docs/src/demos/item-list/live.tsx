import { Avatar, ItemList, Lozenge } from "@vera-ui/react";

export default function Example() {
  return (
    <ItemList
      label="Leave Requests"
      className="w-96 max-w-full"
      items={[
        {
          id: "1",
          title: "Nicole Parker",
          description: "December 28 to 30, vacation",
          start: <Avatar name="Nicole Parker" decorative />,
          end: <Lozenge tone="warning">Waiting</Lozenge>,
          href: "/leave/1",
        },
        {
          id: "2",
          title: "Tom Beckett",
          description: "January 4 to 8, vacation",
          start: <Avatar name="Tom Beckett" decorative />,
          end: <Lozenge tone="success">Approved</Lozenge>,
          href: "/leave/2",
        },
      ]}
    />
  );
}
