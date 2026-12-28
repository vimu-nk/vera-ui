import { Robot, UsersThree } from "@phosphor-icons/react";
import { Avatar, type AvatarSize, type Presence } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { faces, team } from "./data";

const meta = preview.meta({
  title: "Data Display/Avatar",
  component: Avatar,
  args: { name: "Nicole Parker", size: "xl", image: faces.nicole, presence: "online" },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: /Nicole Parker/ })).toBeVisible();
  },
});

const sizes: AvatarSize[] = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"];
export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex items-end gap-4">
        {sizes.map((size) => (
          <Avatar key={size} name="Nicole Parker" image={faces.nicole} size={size} />
        ))}
      </div>
      <div className="flex items-end gap-4">
        {sizes.map((size) => (
          <Avatar key={size} name="Isabel Shaw" size={size} />
        ))}
      </div>
      <Avatar name="Nicole Parker" image={faces.nicole} size="3xl" presence="busy" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: /Busy/ }).getBoundingClientRect().width).toBe(96);
  },
});

const states: Presence[] = ["online", "away", "busy", "offline"];
/** Every state has its own shape, so it reads without color. */
export const PresenceStates = meta.story({
  name: "Presence",
  render: () => (
    <div className="flex gap-8">
      {states.map((presence, i) => (
        <div key={presence} className="flex flex-col items-center gap-2">
          <Avatar name={team[i]?.name ?? ""} image={team[i]?.image} size="xl" presence={presence} />
          <span className="type-helper-01 text-text-secondary capitalize">{presence}</span>
        </div>
      ))}
    </div>
  ),
});

/** People are round. Companies, teams and machines are square. */
export const PeopleAndThings = meta.story({
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar name="Diana Foster" image={faces.diana} size="xl" />
      <Avatar name="Theresa Johnson" size="xl" />
      <Avatar name="Lansdowne Traders" kind="thing" size="xl" />
      <Avatar name="Night Shift Team" kind="thing" icon={UsersThree} size="xl" />
      <Avatar name="Import Service" kind="thing" icon={Robot} size="xl" />
    </div>
  ),
});

/** A steady tint from the name helps to tell people apart in a long list. */
export const Tinted = meta.story({
  render: () => (
    <div className="flex gap-3">
      {team.map((person) => (
        <Avatar key={person.name} name={person.name} accent="auto" size="xl" />
      ))}
    </div>
  ),
});

/** A photo that can't load leaves the initials in place. */
export const BrokenPhoto = meta.story({
  args: { image: "data:image/png;base64,broken", presence: undefined },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("NP")).toBeVisible();
  },
});
