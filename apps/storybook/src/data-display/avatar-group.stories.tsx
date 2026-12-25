import { AvatarGroup } from "@vera-ui/react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { team } from "./data";

const meta = preview.meta({
  title: "Data Display/Avatar Group",
  component: AvatarGroup,
  args: { people: team, label: "Assigned To", size: "lg" },
});

/** The whole group is one button that opens the list of names. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Assigned To/ }));
    await waitFor(() => expect(screen.getByText("Alice Whitman")).toBeVisible());
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
  },
});

export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-5">
      <AvatarGroup people={team} label="Assigned To" size="sm" />
      <AvatarGroup people={team} label="Assigned To" size="md" />
      <AvatarGroup people={team} label="Assigned To" size="lg" />
      <AvatarGroup people={team} label="Assigned To" size="xl" />
    </div>
  ),
});

/** `total` counts people who are not loaded yet. */
export const ManyMore = meta.story({
  args: { people: team.slice(0, 5), total: 128, label: "Course Students", colorful: true },
});
