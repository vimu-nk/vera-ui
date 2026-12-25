import { Button, Lozenge, RecordPager, StepTransition } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navigation/Record Pager",
  component: RecordPager,
  parameters: { layout: "padded" },
});

const requests = [
  { who: "Nicole Parker", what: "Vacation, January 4 to 8", days: "5 days" },
  { who: "Roger Bennett", what: "Vacation, December 28", days: "1 day" },
  { who: "Diana Foster", what: "Vacation, January 11 to 12", days: "2 days" },
  { who: "Isabel Shaw", what: "Medical leave, December 23", days: "1 day" },
];

function Demo() {
  const [index, setIndex] = useState(0);
  const request = requests[index];
  return (
    <div className="w-full max-w-lg rounded-container border border-border-subtle-01 bg-layer-01 p-5">
      <div className="flex items-center justify-between">
        <span className="type-label-01 text-text-secondary">Leave Requests</span>
        <RecordPager
          noun="Request"
          position={index + 1}
          total={requests.length}
          size="sm"
          onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
          onNext={index < requests.length - 1 ? () => setIndex(index + 1) : undefined}
        />
      </div>
      <StepTransition step={index} className="mt-3">
        <div className="flex items-center gap-2">
          <h2 className="type-heading-03">{request?.who}</h2>
          <Lozenge tone="warning">Waiting</Lozenge>
        </div>
        <p className="mt-1 type-body-01 text-text-secondary">
          {request?.what} ({request?.days})
        </p>
      </StepTransition>
      <div className="mt-4 flex gap-2">
        <Button>Approve</Button>
        <Button variant="secondary">Decline</Button>
      </div>
    </div>
  );
}

/** Alt and the up and down arrows step through the list. The record slides in from that side. */
export const Default = meta.story({
  render: () => <Demo />,
  play: async () => {
    await expect(screen.getByRole("button", { name: "Previous Request" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Roger Bennett");
    await userEvent.click(screen.getByRole("button", { name: "Next Request" }));
    await expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Diana Foster");
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
  },
});
