import { ApprovalTrail } from "@vera-ui/react";

export default function Example() {
  return (
    <ApprovalTrail
      label="Leave Approval"
      className="w-96 max-w-full"
      now={Date.UTC(2026, 11, 23, 14, 30)}
      stages={[
        {
          id: "manager",
          title: "Line Manager",
          people: [
            {
              name: "Kevin Mason",
              onBehalfOf: "Tom Beckett",
              decision: "declined",
              date: Date.UTC(2026, 11, 22, 16, 5),
              note: "Two others are away that week. The week after is free.",
            },
          ],
        },
      ]}
    />
  );
}
