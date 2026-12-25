import { announce, Button } from "@vera-ui/react";
import { expect, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Live Announcer",
  render: () => (
    <div className="flex max-w-md flex-col gap-3">
      <p className="type-body-compact-01 text-text-secondary">
        Nothing appears on screen. Screen readers hear the message. Use it after actions whose
        result is not otherwise announced, such as clearing filters or sorting a table.
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          onClick={() => announce("Filters cleared. Showing 214 employees.")}
        >
          Clear Filters
        </Button>
        <Button variant="secondary" onClick={() => announce("Sorted by start date, newest first.")}>
          Sort by Start Date
        </Button>
      </div>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Clear Filters" }));
    await waitFor(() =>
      expect(document.querySelector("[data-vera-announcer=polite]")).toHaveTextContent(
        "Filters cleared. Showing 214 employees.",
      ),
    );
  },
});
