import { SearchHighlight } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Data Table/Search Highlight",
  component: SearchHighlight,
  args: { text: "Diana Foster approved invoice INV-2087 for Café Señora", query: "inv cafe" },
});

/** Marks every word people typed, wherever it is, without minding capitals or accents. */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const marks = [...canvasElement.querySelectorAll("mark")].map((mark) => mark.textContent);
    await expect(marks).toEqual(["inv", "INV", "Café"]);
  },
});

/** Longer text, such as search results. */
export const InResults = meta.story({
  render: () => (
    <ul className="flex max-w-md flex-col gap-3 type-body-01 text-text-primary">
      {[
        "Overtime is paid at one and a half times the hourly rate.",
        "Ask your line manager before working overtime on the weekend.",
        "Night shift rates replace overtime rates between 10:00 PM and 6:00 AM.",
      ].map((text) => (
        <li key={text}>
          <SearchHighlight text={text} query="overtime rate" />
        </li>
      ))}
    </ul>
  ),
});
