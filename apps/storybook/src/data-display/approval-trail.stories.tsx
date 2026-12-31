import { type ApprovalStage, ApprovalTrail, Button } from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { expectBeside, middleOf } from "../middle";
import { ago, faces } from "./data";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const stages: ApprovalStage[] = [
  {
    id: "manager",
    title: "Line Manager",
    people: [
      {
        name: "Kevin Mason",
        description: "Operations",
        decision: "approved",
        date: ago(3, 2),
        note: "Fine with me. Isabel covers the store that week.",
      },
    ],
  },
  {
    id: "finance",
    title: "Finance",
    needs: "all",
    since: ago(3, 2),
    people: [
      {
        name: "Diana Foster",
        image: faces.diana,
        description: "Accountant",
        decision: "approved",
        date: ago(1),
      },
      { name: "Nicole Parker", image: faces.nicole, description: "Payroll Manager" },
    ],
  },
  {
    id: "director",
    title: "Director",
    needs: "any",
    people: [
      { name: "Alice Whitman", description: "HR Director" },
      { name: "Theresa Johnson", description: "Finance Director" },
    ],
  },
];

const meta = preview.meta({
  title: "Data Display/Approval Trail",
  component: ApprovalTrail,
  parameters: { layout: "padded" },
  args: { stages, label: "Travel Request Approval" },
  decorators: [
    (Story) => (
      <div className="max-w-lg">
        <Story />
      </div>
    ),
  ],
});

/** Who approved, who it waits for and for how long, and who comes next. */
export const Default = meta.story({
  args: { onRemind: () => wait(500) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Waiting for Nicole Parker");
    // Every icon stands beside its title, and all of them under the one at the top.
    const top = middleOf(canvas.getByRole("status").querySelector("svg") as Element);
    for (const { title } of stages) {
      const heading = canvas.getByRole("heading", { name: new RegExp(title) });
      const icon = heading.closest("li")?.querySelector("svg") as Element;
      await expectBeside(icon, heading, title);
      await expect(middleOf(icon).x).toBeCloseTo(top.x, 0);
    }
    await userEvent.click(canvas.getByRole("button", { name: /Remind Nicole Parker/ }));
    await expect(
      await canvas.findByRole("button", { name: /Reminded Nicole Parker/ }, { timeout: 3000 }),
    ).toBeVisible();
  },
});

function Deciding() {
  const [decision, setDecision] = useState<"waiting" | "approved" | "declined">("waiting");
  return (
    <ApprovalTrail
      label="Travel Request Approval"
      stages={stages.map((stage) =>
        stage.id === "finance"
          ? {
              ...stage,
              people: stage.people.map((person) =>
                person.name === "Nicole Parker"
                  ? {
                      ...person,
                      decision,
                      date: decision === "waiting" ? undefined : new Date(),
                      note:
                        decision === "declined"
                          ? "The hotel is over the limit. Please pick one under $300 a night."
                          : undefined,
                    }
                  : person,
              ),
            }
          : stage,
      )}
      actions={
        <>
          <Button size="sm" onClick={() => setDecision("approved")}>
            Approve
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setDecision("declined")}>
            Decline
          </Button>
        </>
      }
    />
  );
}
/** When the decision is yours, the buttons sit in the stage itself. */
export const YourDecision = meta.story({
  render: () => <Deciding />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Approve" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Waiting for any one of 2 people");
  },
});

/** One Decline ends it, and later stages say they are not needed. */
export const Declined = meta.story({
  args: {
    stages: stages.map((stage) =>
      stage.id === "finance"
        ? {
            ...stage,
            people: [
              stage.people[0] as (typeof stage.people)[number],
              {
                name: "Nicole Parker",
                image: faces.nicole,
                description: "Payroll Manager",
                decision: "declined",
                date: ago(0, 2),
                note: "The hotel is over the limit. Please pick one under $300 a night.",
              },
            ],
          }
        : stage,
    ),
  },
});

export const Approved = meta.story({
  args: {
    stages: [
      {
        id: "1",
        title: "Faculty Office",
        people: [{ name: "Kevin Mason", decision: "approved", date: ago(6) }],
      },
      {
        id: "2",
        title: "Exam Board",
        needs: 2,
        people: [
          { name: "Alice Whitman", decision: "approved", date: ago(5) },
          { name: "Isabel Shaw", decision: "approved", date: ago(5), onBehalfOf: "Roger Bennett" },
          { name: "Theresa Johnson" },
        ],
      },
    ],
    label: "Exam Results Approval",
  },
});
