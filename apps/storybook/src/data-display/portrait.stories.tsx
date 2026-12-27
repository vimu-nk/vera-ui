import {
  Avatar,
  AvatarGroup,
  Person,
  Portrait,
  type PortraitLook,
  type PortraitProps,
} from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const crew: { name: string; look: PortraitLook }[] = [
  {
    name: "Arthur Reed",
    look: {
      hair: "short",
      hairColor: "brown",
      skin: "olive",
      beard: "stubble",
      headwear: "hardhat",
      clothes: "vest",
      background: "yellow",
    },
  },
  {
    name: "Alice Whitman",
    look: {
      skin: "tan",
      headwear: "headscarf",
      headwearColor: "teal",
      clothes: "blazer",
      clothesColor: "gray",
      background: "teal",
    },
  },
  {
    name: "Martin Gardner",
    look: {
      hairColor: "black",
      skin: "olive",
      beard: "beard",
      headwear: "turban",
      headwearColor: "orange",
      clothes: "shirt",
      clothesColor: "white",
      background: "blue",
    },
  },
  {
    name: "Grace Oakley",
    look: {
      hair: "afro",
      hairColor: "black",
      skin: "deep",
      clothes: "blazer",
      clothesColor: "purple",
      background: "magenta",
    },
  },
  {
    name: "Walter Hughes",
    look: {
      hair: "bald",
      hairColor: "gray",
      skin: "brown",
      beard: "beard",
      glasses: "square",
      clothes: "shirt",
      clothesColor: "blue",
      background: "green",
    },
  },
  {
    name: "Helen Marsh",
    look: {
      hair: "bun",
      hairColor: "white",
      skin: "fair",
      glasses: "round",
      clothes: "tee",
      clothesColor: "teal",
      background: "purple",
    },
  },
];

const meta = preview.meta({
  title: "Data Display/Portrait",
  component: Portrait,
  args: { name: "Nicole Parker", label: "Nicole Parker", className: "size-40 rounded-avatar" },
});

/** Until people choose a look, a blue figure stands for them. The same name always gets the same one. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "Nicole Parker" })).toBeVisible();
  },
});

/** Drawn people in an Avatar, at every size. The face gets simpler below 32 pixels. */
export const InAnAvatar = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      {(["2xl", "xl", "lg", "md", "sm"] as const).map((size) => (
        <div key={size} className="flex gap-3">
          {crew.map(({ name, look }) => (
            <Avatar key={name} name={name} size={size} image={<Portrait look={look} />} />
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const [big] = canvas.getAllByRole("img", { name: "Helen Marsh" });
    // The drawing fills the avatar, and the initials are gone.
    const drawing = big?.querySelector("svg") as SVGElement;
    await expect(drawing.getBoundingClientRect().width).toBe(64);
    await expect(big).not.toHaveTextContent("HM");
    const mouth = (avatar?: Element) =>
      [...(avatar?.querySelectorAll("path[stroke-linecap]") ?? [])].filter(
        (line) => line.getBoundingClientRect().width > 0,
      ).length;
    const small = canvas.getAllByRole("img", { name: "Helen Marsh" })[3];
    await expect(mouth(big)).toBe(1);
    await expect(mouth(small)).toBe(0);
  },
});

/** Wherever Vera shows a person, `image` takes a portrait. */
export const WithNamesAndGroups = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-5">
      {crew.slice(0, 3).map(({ name, look }) => (
        <Person
          key={name}
          name={name}
          description="Harbor Crew"
          presence="online"
          image={<Portrait look={look} />}
        />
      ))}
      <AvatarGroup
        label="On This Shift"
        size="lg"
        people={crew.map(({ name, look }) => ({ name, image: <Portrait look={look} /> }))}
      />
    </div>
  ),
});

const genders: { title: string; gender: PortraitProps["gender"] }[] = [
  { title: "Woman", gender: "woman" },
  { title: "Man", gender: "man" },
  { title: "Neutral", gender: "neutral" },
];
/** Where the figure starts, when people told you. It stays blue, so nobody guesses how they look. */
export const Genders = meta.story({
  render: () => (
    <div className="flex flex-col gap-5">
      {genders.map(({ title, gender }) => (
        <div key={title} className="flex flex-col gap-2">
          <span className="type-label-01 text-text-secondary">{title}</span>
          <div className="flex gap-3">
            {["Robin Hale", "Alex Monroe", "Sam Whitaker", "Casey Flynn", "Riley Stone"].map(
              (name) => (
                <Avatar
                  key={name}
                  name={name}
                  size="2xl"
                  image={<Portrait name={name} gender={gender} />}
                />
              ),
            )}
          </div>
        </div>
      ))}
    </div>
  ),
});

/** A stored word that Vera doesn't know counts as not chosen, so an old look never breaks. */
export const UnknownWords = meta.story({
  args: { look: { skin: "tan", hair: "constructor", clothes: "cape" } as unknown as PortraitLook },
  play: async ({ canvas }) => {
    const portrait = canvas.getByRole("img", { name: "Nicole Parker" });
    const fills = [...portrait.querySelectorAll("[fill]")].map((each) => each.getAttribute("fill"));
    await expect(fills).toContain("var(--vera-portrait-skin-tan)");
    await expect(fills.join()).not.toMatch(/undefined|cape|constructor/);
  },
});

/** Hair comes out under a hat, and never over the face. */
export const UnderAHat = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      {(["hardhat", "cap", "turban"] as const).map((headwear) => (
        <div key={headwear} className="flex gap-3">
          {(["short", "curls", "afro", "long", "ponytail", "braids"] as const).map((hair) => (
            <Portrait
              key={hair}
              label={`${headwear}, ${hair}`}
              look={{ headwear, hair, hairColor: "chestnut", skin: "fair", headwearColor: "red" }}
              className="size-20 rounded-avatar"
            />
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const hair of ["ponytail", "afro", "long"]) {
      const portrait = canvas.getByRole("img", { name: `hardhat, ${hair}` });
      const under = portrait.querySelector("svg svg") as SVGSVGElement;
      // One step in the hair is as long as one step in the picture, and starts at the same place.
      const inner = (under.firstElementChild as SVGGraphicsElement).getScreenCTM();
      const outer = (under.parentNode as SVGGraphicsElement).getScreenCTM();
      await expect(inner?.f).toBeCloseTo(outer?.f ?? 0, 1);
      await expect(inner?.a).toBeCloseTo(outer?.a ?? 0, 2);
    }
  },
});
