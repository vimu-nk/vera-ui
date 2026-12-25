import { type CommentData, CommentThread } from "@vera-ui/react";
import { useState } from "react";

const first: CommentData[] = [
  {
    id: "1",
    author: { name: "Arthur Reed" },
    date: "2026-12-02T09:40:00-05:00",
    text: "The total doesn't match the delivery note. Do we know why?",
    replies: [
      {
        id: "2",
        author: { name: "Nicole Parker" },
        date: "2026-12-02T10:05:00-05:00",
        text: "Two pallets came a day later. I have added the second note.",
        mine: true,
      },
    ],
  },
];

export default function Example() {
  const [comments, setComments] = useState(first);
  return (
    <CommentThread
      label="Comments on Invoice 2087"
      className="w-[30rem] max-w-full"
      me={{ name: "Nicole Parker" }}
      comments={comments}
      onAdd={(text, parentId) => {
        const added: CommentData = {
          id: `${Date.now()}`,
          author: { name: "Nicole Parker" },
          date: new Date(),
          text,
          mine: true,
        };
        setComments(
          parentId
            ? comments.map((each) =>
                each.id === parentId
                  ? { ...each, replies: [...(each.replies ?? []), added] }
                  : each,
              )
            : [...comments, added],
        );
      }}
    />
  );
}
