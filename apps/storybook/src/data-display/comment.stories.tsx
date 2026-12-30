import { type CommentData, CommentThread } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { middleOf } from "../middle";
import { ago, faces } from "./data";

const me = { name: "Nicole Parker", image: faces.nicole };
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const start: CommentData[] = [
  {
    id: "1",
    author: { name: "Diana Foster", image: faces.diana },
    date: ago(1, 3),
    text: "The total does not match the order. The order says 24 boxes, the invoice says 26.\nOrder: https://example.com/orders/2087",
    replies: [
      {
        id: "2",
        author: { name: "Roger Bennett", image: faces.roger },
        date: ago(1, 1),
        text: "Two extra boxes came on the same van. I have the signed slip.",
      },
      {
        id: "3",
        author: me,
        date: ago(0, 2),
        text: "Thanks. I will add them to the order.",
        mine: true,
        edited: true,
      },
    ],
  },
  {
    id: "4",
    author: me,
    date: ago(0, 0, 12),
    text: "Order updated. This can go out now.",
    mine: true,
  },
];

const meta = preview.meta({
  title: "Data Display/Comment",
  component: CommentThread,
  parameters: { layout: "padded" },
  args: { comments: start, label: "Comments on Invoice 2087" },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
});

function Live() {
  const [comments, setComments] = useState(start);
  const edit = (
    list: readonly CommentData[],
    id: string,
    change: (c: CommentData) => CommentData | null,
  ): CommentData[] =>
    list.flatMap((c) => {
      const next = c.id === id ? change(c) : c;
      return next ? [{ ...next, replies: next.replies && edit(next.replies, id, change) }] : [];
    });
  return (
    <CommentThread
      label="Comments on Invoice 2087"
      comments={comments}
      me={me}
      onAdd={async (text, parentId) => {
        await wait(400);
        const fresh: CommentData = {
          id: crypto.randomUUID(),
          author: me,
          date: new Date(),
          text,
          mine: true,
        };
        setComments((list) =>
          parentId
            ? edit(list, parentId, (c) => ({ ...c, replies: [...(c.replies ?? []), fresh] }))
            : [...list, fresh],
        );
      }}
      onEdit={async (id, text) => {
        await wait(400);
        setComments((list) => edit(list, id, (c) => ({ ...c, text, edited: true })));
      }}
      onDelete={(id) => setComments((list) => edit(list, id, () => null))}
    />
  );
}
/** Ctrl and Enter sends. If sending fails, what you wrote stays in the box. */
export const Default = meta.story({
  render: () => <Live />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Reply to Diana Foster" }));
    const box = canvas.getByRole("textbox", { name: "Reply to Diana Foster" });
    await waitFor(() => expect(box).toHaveFocus());
    await userEvent.type(box, "Please attach the slip.{Control>}{Enter}{/Control}");
    await waitFor(
      () => expect(canvas.getByText("Please attach the slip.", { selector: "p" })).toBeVisible(),
      {
        timeout: 3000,
      },
    );
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
  },
});

/** The line leaves the first picture and bends into the picture of each reply. */
export const FromPersonToPerson = meta.story({
  play: async ({ canvas }) => {
    const [first, reply] = canvas.getAllByRole("article") as [HTMLElement, HTMLElement];
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
    const picture = (comment: Element) => comment.firstElementChild as Element;
    const line = first.nextElementSibling as Element;
    const bend = reply.previousElementSibling?.firstElementChild as Element;
    await expect(middleOf(line).x).toBeCloseTo(middleOf(picture(first)).x, 0);
    const start = line.getBoundingClientRect();
    const end = bend.getBoundingClientRect();
    const under = picture(first).getBoundingClientRect().bottom;
    await expect(start.top - under).toBeGreaterThan(0);
    await expect(start.top - under).toBeLessThan(10);
    // No gap between the two, and it arrives at the middle of the reply's picture.
    await expect(end.top - start.bottom).toBeLessThanOrEqual(0.5);
    await expect(end.left).toBeCloseTo(start.left, 0);
    await expect(Math.abs(end.bottom - 1 - middleOf(picture(reply)).y)).toBeLessThanOrEqual(1);
  },
});

export const EditAndDelete = meta.story({
  render: () => <Live />,
  play: async ({ canvas }) => {
    const edits = canvas.getAllByRole("button", { name: "Edit Comment" });
    await userEvent.click(edits[1] as HTMLElement);
    const box = canvas.getByRole("textbox", { name: "Edit Comment" });
    await userEvent.clear(box);
    await userEvent.type(box, "This went out today.");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await waitFor(
      () => expect(canvas.getByText("This went out today.", { selector: "p" })).toBeVisible(),
      {
        timeout: 3000,
      },
    );
    const deletes = canvas.getAllByRole("button", { name: "Delete Comment" });
    await userEvent.click(deletes[0] as HTMLElement);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    await waitFor(() => expect(canvas.queryByText(/I will add them/)).toBeNull());
  },
});

export const SendingAndFailed = meta.story({
  args: {
    comments: [
      {
        id: "1",
        author: me,
        date: ago(0),
        text: "Is the van back from service?",
        mine: true,
        status: "sending",
      },
      {
        id: "2",
        author: me,
        date: ago(0),
        text: "I need it for the 2:00 PM run.",
        mine: true,
        status: "failed",
      },
    ],
    onRetry: () => {},
  },
});

/** People who can only read get no buttons and no box. */
export const ReadOnly = meta.story({ args: { highlighted: "4" } });
