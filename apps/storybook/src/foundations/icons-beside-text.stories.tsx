import { Moon, Truck } from "@phosphor-icons/react";
import { ChoiceTiles, Field, SectionMessage, Steps, TextInput, Timeline } from "@vera-ui/react";
import type { ReactNode } from "react";
import preview from "../../.storybook/preview";
import { expectBeside } from "../middle";

const meta = preview.meta({
  title: "Foundations/Icons Beside Text",
  parameters: { layout: "padded" },
  tags: ["!autodocs"],
});

const LONG = "It is long enough for a second line, and the icon stays beside the first one.";

/** The words beside the icon, and the part that shows both. */
const PARTS: [string, ReactNode][] = [
  ["The Order Is Late", <SectionMessage key="1" tone="warning" title="The Order Is Late" />],
  [LONG, <SectionMessage key="2">{LONG}</SectionMessage>],
  [
    "Enter a date after today",
    <Field key="3" label="Delivery Date" error="Enter a date after today">
      <TextInput />
    </Field>,
  ],
  [
    "Night Shift",
    <ChoiceTiles
      key="4"
      label="Shift"
      columns={1}
      options={[{ value: "night", title: "Night Shift", description: LONG, icon: Moon }]}
      onValueChange={() => {}}
    />,
  ],
  [
    "Handed to Driver",
    <Timeline
      key="5"
      label="Order 2087"
      items={[
        { id: "1", title: "Handed to Driver", description: LONG, date: new Date(), icon: Truck },
      ]}
    />,
  ],
  [
    "Company",
    <Steps
      key="6"
      aria-label="New Company Steps"
      orientation="vertical"
      current="people"
      steps={[
        { id: "company", label: "Company", description: LONG },
        { id: "people", label: "People" },
      ]}
    />,
  ],
];

/**
 * An icon beside text gets a box as high as one line of that text, `h-lh`, and stands in the
 * middle of it. So it stays right when the text wraps or its size changes.
 */
export const FirstLine = meta.story({
  render: () => (
    <div className="flex max-w-sm flex-col gap-6">
      {PARTS.map(([text, part]) => (
        <div key={text} data-beside={text}>
          {part}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const part of canvasElement.querySelectorAll<HTMLElement>("[data-beside]"))
      await expectBeside(part.querySelector("svg") as Element, part, part.dataset.beside as string);
  },
});
