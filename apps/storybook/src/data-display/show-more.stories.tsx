import { Lozenge, ShowMore, ShowMoreList } from "@vera-ui/react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { team } from "./data";

const meta = preview.meta({
  title: "Data Display/Show More",
  component: ShowMore,
  parameters: { layout: "padded" },
  args: {
    children:
      "The van was checked at 8:10 AM before the airport run. The right side panel has a dent about 20 cm wide, with no sharp edges and no loose parts. Doors, lights and brakes all work. The driver says it was there after the last delivery on Friday. We booked the repair for this Friday and the customer has been told. Until then the van stays on short routes only, and the driver checks the panel each morning.",
  },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Show More" });
    await userEvent.click(button);
    await expect(canvas.getByRole("button", { name: "Show Less" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  },
});

/** Text that fits gets no button. */
export const ShortText = meta.story({
  args: { children: "Doors, lights and brakes all work." },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

export const List = meta.story({
  render: () => (
    <ShowMoreList noun="People" label="On Leave Today" initial={3}>
      {team.map((person) => (
        <div key={person.name} className="flex justify-between gap-4 py-1.5 type-body-compact-01">
          {person.name}
          <Lozenge>{person.description}</Lozenge>
        </div>
      ))}
    </ShowMoreList>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Show 4 More People/ }));
    await waitFor(() => expect(canvas.getByText("Kevin Mason")).toBeVisible());
  },
});
