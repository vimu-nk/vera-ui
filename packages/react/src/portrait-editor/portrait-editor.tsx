import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Shuffle } from "@phosphor-icons/react";
import { type ReactElement, useId, useState } from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { paint } from "../portrait/drawing";
import {
  PARTS,
  type PortraitGender,
  type PortraitLook,
  surpriseLook,
  wholeLook,
} from "../portrait/looks";
import { Portrait } from "../portrait/portrait";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { portraitEditorWords } from "./words";

export interface PortraitEditorProps {
  /** Their name. Until they choose something, the same name always gets the same figure. */
  name: string;
  /** The look they have now, as you stored it. */
  value?: PortraitLook;
  /** Gets the whole look after every choice. Store it as it is: it is a small object of words. */
  onValueChange?: (look: Required<PortraitLook>) => void;
  /**
   * Where the figure starts, when the person told you. Every choice stays open to everybody.
   * Never guess it from a name. @default "neutral"
   */
  gender?: PortraitGender;
  disabled?: boolean;
  className?: string;
}

type Part = keyof PortraitLook;
type Section = "face" | "hair" | "headwear" | "clothes";

/** The parts that are a color: the name of the token that paints them. */
const COLOR: Partial<Record<Part, string>> = {
  skin: "skin",
  hairColor: "hair",
  headwearColor: "cloth",
  clothesColor: "cloth",
  background: "back",
};

const choice = [
  "cursor-pointer border-2 border-transparent bg-transparent p-0.5 outline-none",
  "transition-colors duration-fast-02 hover:border-portrait-tile-border data-[checked]:border-portrait-tile-border-selected",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
];

/**
 * People make their own portrait from hair, skin, glasses, headwear, clothes and colors. Every
 * choice shows their own figure with that one part changed, so nobody has to imagine it.
 */
export function PortraitEditor({
  name,
  value,
  onValueChange,
  gender,
  disabled = false,
  className,
}: PortraitEditorProps): ReactElement {
  const words = useWords("portraitEditor", portraitEditorWords);
  const [section, setSection] = useState<Section>("face");
  const [own, setOwn] = useState<PortraitLook>();
  const look = wholeLook(value ?? own, name, gender);
  const change = (next: Required<PortraitLook>) => {
    setOwn(next);
    onValueChange?.(next);
  };
  const names: Record<Part, Record<string, string>> = {
    hair: words.hairNames,
    hairColor: words.hairColorNames,
    skin: words.skinNames,
    beard: words.beardNames,
    glasses: words.glassesNames,
    headwear: words.headwearNames,
    headwearColor: words.colorNames,
    clothes: words.clothesNames,
    clothesColor: words.colorNames,
    background: words.colorNames,
    mood: words.moodNames,
  };
  const row = (part: Part) => (
    <Choices
      key={part}
      part={part}
      label={words[part]}
      names={names[part]}
      look={look}
      disabled={disabled}
      onChange={(chosen) => change({ ...look, [part]: chosen })}
    />
  );
  // What always has one color of its own isn't asked about.
  const colored = look.headwear !== "none" && look.headwear !== "hardhat";
  const parts: Record<Section, Part[]> = {
    face: ["skin", "beard", "glasses", "mood"],
    hair: ["hair", "hairColor"],
    headwear: colored ? ["headwear", "headwearColor"] : ["headwear"],
    clothes: look.clothes === "vest" ? ["clothes"] : ["clothes", "clothesColor"],
  };

  return (
    <div className={cn("@container w-xl max-w-full min-w-0", className)}>
      <div className="flex flex-col gap-5 @md:flex-row @md:gap-6">
        <div className="flex shrink-0 gap-4 @md:w-36 @md:flex-col">
          <div className="flex shrink-0 flex-col items-center gap-3">
            <Portrait
              look={look}
              label={words.portrait}
              className="size-28 rounded-avatar @md:size-36"
            />
            <div aria-hidden="true" className="flex items-center gap-3">
              <span className="size-avatar-xl">
                <Portrait look={look} className="rounded-avatar" />
              </span>
              <span className="size-avatar-md">
                <Portrait look={look} className="rounded-avatar" />
              </span>
            </div>
          </div>
          <div className="flex min-w-0 flex-col items-start gap-4">
            {row("background")}
            <Button
              variant="secondary"
              startIcon={<Icon icon={Shuffle} />}
              disabled={disabled}
              onClick={() => {
                const next = surpriseLook();
                change(next);
                announce(
                  words.surprised(words.hairNames[next.hair], words.clothesNames[next.clothes]),
                );
              }}
            >
              {words.surprise}
            </Button>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* Longer words in another language scroll sideways on a phone. */}
          <div className="-m-1 max-w-full overflow-x-auto p-1">
            <SegmentedControl
              aria-label={words.sections}
              options={[
                { value: "face", label: words.faceSection },
                { value: "hair", label: words.hairSection },
                { value: "headwear", label: words.headwearSection },
                { value: "clothes", label: words.clothesSection },
              ]}
              value={section}
              onValueChange={(next) => setSection(next as Section)}
            />
          </div>
          {/* As tall as the tallest group, so a window around it doesn't jump. */}
          <div className="flex min-h-84 flex-col gap-4">
            {parts[section].map(row)}
            {section === "hair" && look.headwear === "headscarf" && (
              <p className="type-helper-01 text-field-description">{words.hairCovered}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Choices({
  part,
  label,
  names,
  look,
  disabled,
  onChange,
}: {
  part: Part;
  label: string;
  names: Record<string, string>;
  look: Required<PortraitLook>;
  disabled: boolean;
  onChange: (chosen: string) => void;
}): ReactElement {
  const id = useId();
  const color = COLOR[part];
  // Under a hat, all hair would look the same.
  const shown = part === "hair" ? { ...look, headwear: "none" as const } : look;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline gap-2 type-label-01">
        <span id={id} className="font-medium text-field-label">
          {label}
        </span>
        <span aria-hidden="true" className="text-field-description">
          {names[look[part]]}
        </span>
      </div>
      <RadioGroup
        aria-labelledby={id}
        value={look[part]}
        disabled={disabled}
        onValueChange={(chosen) => onChange(String(chosen))}
        className={cn("-m-0.5 flex flex-wrap", color ? "gap-0.5" : "gap-1")}
      >
        {PARTS[part].map((each) => (
          <Radio.Root
            key={each}
            value={each}
            aria-label={names[each]}
            {...hint(names[each])}
            className={cn(choice, color ? "size-8 rounded-full" : "size-15 rounded-tile")}
          >
            {color ? (
              <span
                className="block size-full rounded-full border border-portrait-tile-border"
                style={{ background: paint(`${color}-${each}`) }}
              />
            ) : (
              <Portrait look={{ ...shown, [part]: each }} className="rounded-control" />
            )}
          </Radio.Root>
        ))}
      </RadioGroup>
    </div>
  );
}
