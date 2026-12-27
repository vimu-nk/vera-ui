import { PortraitEditor } from "@vera-ui/react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";

const meta = preview.meta({
  title: "Forms/Portrait Editor",
  component: PortraitEditor,
  args: { name: "Nicole Parker", onValueChange: fn() },
});

/** Everybody starts as a blue figure. Every choice shows that figure with one part changed. */
export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Tan" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Hair" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Braids" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Chestnut" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ skin: "tan", hair: "braids", hairColor: "chestnut" }),
    );
    // The arrow keys choose, as in any group of radio buttons.
    await userEvent.keyboard("{ArrowRight}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ hairColor: "red" }),
    );
    // Its name fades in as a tooltip. Halfway, it has too little contrast for the axe check.
    await waitFor(() =>
      expect(screen.getByText("Red", { selector: "[data-hint-box]" })).toBeVisible(),
    );
    await settled();
  },
});

/** A headscarf covers the hair, and a hardhat has one color, so nobody is asked for another. */
export const Headwear = meta.story({
  args: { value: undefined },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Headwear" }));
    await userEvent.click(canvas.getByRole("radio", { name: "Hardhat" }));
    await expect(canvas.queryByRole("radiogroup", { name: "Color" })).toBeNull();
    await userEvent.click(canvas.getByRole("radio", { name: "Headscarf" }));
    await expect(canvas.getByRole("radiogroup", { name: "Color" })).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Hair" }));
    await expect(canvas.getByText("The headscarf covers the hair.")).toBeVisible();
  },
});

/** Surprise Me mixes everything, but never the blue of somebody who hasn't chosen. */
export const Surprise = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    for (let press = 1; press <= 5; press += 1) {
      await userEvent.click(canvas.getByRole("button", { name: "Surprise Me" }));
      await expect(args.onValueChange).toHaveBeenCalledTimes(press);
      const [look] = (args.onValueChange as ReturnType<typeof fn>).mock.lastCall ?? [];
      await expect(look.skin).not.toBe("blue");
      await expect(look.hairColor).not.toBe("blue");
    }
  },
});

/** Opened again, it shows the look that was stored. */
export const Stored = meta.story({
  args: {
    value: {
      hair: "ponytail",
      hairColor: "chestnut",
      skin: "fair",
      beard: "none",
      glasses: "round",
      headwear: "hardhat",
      headwearColor: "teal",
      clothes: "vest",
      clothesColor: "green",
      background: "orange",
      mood: "smile",
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Fair" })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Orange" })).toBeChecked();
  },
});

export const Disabled = meta.story({ args: { disabled: true } });
