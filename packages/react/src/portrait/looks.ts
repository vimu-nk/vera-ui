export type PortraitGender = "woman" | "man" | "neutral";
export type PortraitHair =
  | "bald"
  | "buzz"
  | "short"
  | "side"
  | "quiff"
  | "curls"
  | "afro"
  | "bob"
  | "long"
  | "waves"
  | "bun"
  | "ponytail"
  | "braids";
export type PortraitHairColor =
  "blue" | "black" | "brown" | "chestnut" | "red" | "blond" | "gray" | "white";
export type PortraitSkin = "blue" | "porcelain" | "fair" | "tan" | "olive" | "brown" | "deep";
export type PortraitBeard = "none" | "stubble" | "mustache" | "beard";
export type PortraitGlasses = "none" | "round" | "square";
export type PortraitHeadwear = "none" | "headscarf" | "turban" | "hardhat" | "cap";
export type PortraitClothes = "tee" | "shirt" | "blazer" | "vest" | "hoodie";
export type PortraitClothColor =
  "blue" | "teal" | "green" | "orange" | "red" | "purple" | "magenta" | "gray" | "white";
export type PortraitBackground =
  "blue" | "teal" | "green" | "yellow" | "orange" | "magenta" | "purple" | "gray";
export type PortraitMood = "smile" | "calm";

/** How somebody looks, as plain words that you can store. What is left out comes from the first look. */
export interface PortraitLook {
  /** The cut of the hair. */
  hair?: PortraitHair;
  /** Also colors the beard. */
  hairColor?: PortraitHairColor;
  /** `blue` is the figure of somebody who hasn't chosen yet. */
  skin?: PortraitSkin;
  beard?: PortraitBeard;
  glasses?: PortraitGlasses;
  /** What they wear on the head. A headscarf covers the hair. */
  headwear?: PortraitHeadwear;
  /** For a headscarf, a turban or a cap. A hardhat is always yellow. */
  headwearColor?: PortraitClothColor;
  /** `vest` is a safety vest, which is always orange. */
  clothes?: PortraitClothes;
  clothesColor?: PortraitClothColor;
  /** The color behind them. It gets darker in the dark theme. */
  background?: PortraitBackground;
  mood?: PortraitMood;
}

/** Everything there is to choose, in the order that people see it. */
export const PARTS: { [Part in keyof PortraitLook]-?: readonly Required<PortraitLook>[Part][] } = {
  hair: [
    "bald",
    "buzz",
    "short",
    "side",
    "quiff",
    "curls",
    "afro",
    "bob",
    "long",
    "waves",
    "bun",
    "ponytail",
    "braids",
  ],
  hairColor: ["black", "brown", "chestnut", "red", "blond", "gray", "white", "blue"],
  skin: ["porcelain", "fair", "tan", "olive", "brown", "deep", "blue"],
  beard: ["none", "stubble", "mustache", "beard"],
  glasses: ["none", "round", "square"],
  headwear: ["none", "headscarf", "turban", "hardhat", "cap"],
  headwearColor: ["blue", "teal", "green", "orange", "red", "purple", "magenta", "gray", "white"],
  clothes: ["tee", "shirt", "blazer", "vest", "hoodie"],
  clothesColor: ["blue", "teal", "green", "orange", "red", "purple", "magenta", "gray", "white"],
  background: ["blue", "teal", "green", "yellow", "orange", "magenta", "purple", "gray"],
  mood: ["smile", "calm"],
};

/** Where each gender starts. Afterwards every choice is open to everybody. */
const FIRST: Record<
  PortraitGender,
  { hair: PortraitHair[]; beard: PortraitBeard[]; clothes: PortraitClothes[] }
> = {
  woman: {
    hair: ["long", "bob", "bun", "waves", "ponytail", "curls", "braids", "afro"],
    beard: ["none"],
    clothes: ["blazer", "tee", "shirt", "hoodie"],
  },
  man: {
    hair: ["short", "side", "quiff", "buzz", "curls", "bald", "afro"],
    beard: ["none", "beard", "stubble", "none", "mustache"],
    clothes: ["shirt", "blazer", "tee", "hoodie"],
  },
  neutral: {
    hair: ["curls", "short", "bob", "afro", "side", "buzz"],
    beard: ["none"],
    clothes: ["tee", "hoodie", "shirt"],
  },
};

const pick = <Item>(items: readonly Item[], chance: number): Item =>
  items[Math.floor(chance * items.length)] as Item;

/**
 * The look of somebody who hasn't chosen one. The same name always gets the same figure, and it is
 * all blue, so nobody guesses what a real person looks like.
 */
function firstLook(name: string, gender: PortraitGender): Required<PortraitLook> {
  let hash = 2166136261;
  for (const letter of name) hash = Math.imul(hash ^ (letter.codePointAt(0) ?? 0), 16777619) >>> 0;
  const next = () => {
    hash = (Math.imul(hash ^ (hash >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
    return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296;
  };
  const first = FIRST[gender];
  return {
    hair: pick(first.hair, next()),
    hairColor: "blue",
    skin: "blue",
    beard: pick(first.beard, next()),
    glasses: "none",
    headwear: "none",
    headwearColor: "teal",
    clothes: pick(first.clothes, next()),
    clothesColor: "blue",
    background: "blue",
    mood: "smile",
  };
}

/** Fills in what is missing. A stored word that Vera doesn't know counts as missing. */
export function wholeLook(
  look: PortraitLook | undefined,
  name = "",
  gender: PortraitGender = "neutral",
): Required<PortraitLook> {
  const whole: Record<string, string> = firstLook(name, gender);
  for (const [part, choices] of Object.entries(PARTS)) {
    const chosen = look?.[part as keyof PortraitLook];
    if (chosen && (choices as readonly string[]).includes(chosen)) whole[part] = chosen;
  }
  return whole as unknown as Required<PortraitLook>;
}

/** Any look at all, except the blue of somebody who hasn't chosen. */
export function surpriseLook(): Required<PortraitLook> {
  const look: Record<string, string> = {};
  for (const [part, choices] of Object.entries(PARTS))
    look[part] = pick(
      (choices as readonly string[]).filter(
        (choice) => choice !== "blue" || (part !== "skin" && part !== "hairColor"),
      ),
      Math.random(),
    );
  // Most people wear nothing on the head.
  if (Math.random() < 0.6) look.headwear = "none";
  return look as unknown as Required<PortraitLook>;
}
