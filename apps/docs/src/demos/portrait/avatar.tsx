import { AvatarGroup, Person, Portrait, type PortraitLook } from "@vera-ui/react";

const crew: { name: string; photo?: string; look?: PortraitLook }[] = [
  {
    name: "Arthur Reed",
    look: {
      hair: "short",
      hairColor: "brown",
      skin: "olive",
      headwear: "hardhat",
      clothes: "vest",
    },
  },
  {
    name: "Grace Oakley",
    look: {
      hair: "afro",
      hairColor: "black",
      skin: "deep",
      clothes: "blazer",
      background: "magenta",
    },
  },
  { name: "Robin Hale" },
];

// A photo goes first. Without one there is the portrait, or a blue figure until they choose.
const people = crew.map(({ name, photo, look }) => ({
  name,
  image: photo ?? <Portrait name={name} look={look} />,
}));

export default function Example() {
  return (
    <div className="flex flex-col items-start gap-4">
      {people.map((person) => (
        <Person key={person.name} {...person} description="Harbor Crew" />
      ))}
      <AvatarGroup label="On This Shift" size="lg" people={people} />
    </div>
  );
}
