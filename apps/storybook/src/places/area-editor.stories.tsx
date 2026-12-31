import { AreaEditor } from "@vera-ui/maps";
import { expect, fireEvent, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { sites, towns, zones } from "./data-maps";
import { northeast } from "./data-northeast";

const meta = preview.meta({
  title: "Projects, People and Places/Area Editor",
  component: AreaEditor,
  parameters: { layout: "padded" },
  args: {
    label: "Delivery Area",
    names: towns,
    land: northeast,
    onSave: fn(),
  },
});

/** Presses the map at a share of its width and height. */
const press = (map: HTMLElement, x: number, y: number) => {
  const box = map.getBoundingClientRect();
  return fireEvent.click(map, {
    clientX: box.left + box.width * x,
    clientY: box.top + box.height * y,
  });
};

/**
 * Drag a corner to move it. The small dots between two corners add a new one. With the keyboard,
 * Tab goes to a corner, the arrow keys move it and Delete removes it.
 */
export const ChangeAnArea = meta.story({
  name: "Change an Area",
  args: {
    defaultValue: {
      label: "Newark and Hoboken",
      border: [
        [-74.24, 40.69],
        [-74.2, 40.79],
        [-74.08, 40.8],
        [-74.02, 40.74],
        [-74.07, 40.68],
      ],
    },
    places: sites.slice(0, 2),
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const first = await canvas.findByRole("button", { name: /^Corner 1 of 5/ });
    const size = () => canvas.getByText(/^Size /).textContent;
    const before = size();
    first.focus();
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    await waitFor(() => expect(size()).not.toBe(before));
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(size()).toBe(before));

    await userEvent.click(canvas.getByRole("button", { name: "Add a Corner After Corner 1" }));
    const added = await canvas.findByRole("button", { name: /^Corner 2 of 6/ });
    await waitFor(() => expect(added).toHaveFocus());
    await userEvent.keyboard("{Delete}");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: /^Corner 2 of 5/ })).toHaveFocus(),
    );

    await userEvent.click(canvas.getByRole("button", { name: "Save Area" }));
    await waitFor(() =>
      expect(args.onSave).toHaveBeenCalledWith({
        label: "Newark and Hoboken",
        border: args.defaultValue?.border,
      }),
    );
    await settled();
  },
});

/** An empty map, with the areas that exist already. The text under it says what to do. */
export const NewArea = meta.story({
  name: "New Area",
  args: { areas: zones, center: [-75.2, 42], zoom: 5.4 },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const map = await canvas.findByRole("group", { name: "Map" });
    await userEvent.click(canvas.getByRole("button", { name: "Save Area" }));
    await expect(await canvas.findByText(/Press the map to set the corners/)).toBeVisible();
    for (const [x, y] of [
      [0.4, 0.4],
      [0.6, 0.4],
      [0.6, 0.7],
      [0.4, 0.7],
    ] as const)
      await press(map, x, y);
    await canvas.findByRole("button", { name: /^Corner 4 of 4/ });
    await expect(await canvas.findByText("Give the area a name.")).toBeVisible();
    await expect(args.onSave).not.toHaveBeenCalled();
    await userEvent.type(canvas.getByRole("textbox", { name: "Name" }), "Catskills");
    await userEvent.click(canvas.getByRole("button", { name: "Save Area" }));
    await waitFor(() =>
      expect(args.onSave).toHaveBeenCalledWith({ label: "Catskills", border: expect.any(Array) }),
    );
    await settled();
  },
});

/** A circle has two handles: one moves it, the one on its edge makes it larger or smaller. */
export const ACircle = meta.story({
  name: "A Circle",
  args: {
    defaultValue: { label: "Same-Day Delivery", around: { at: [-74.0, 40.72], km: 62 } },
    places: sites.slice(0, 3),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const edge = await canvas.findByRole("button", { name: /^Edge of the Circle/ });
    const size = () => canvas.getByText(/^Size /).textContent;
    const before = size();
    edge.focus();
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
    await waitFor(() => expect(size()).not.toBe(before));
    // What is drawn stays with the other tool.
    await userEvent.click(canvas.getByRole("button", { name: "Shape" }));
    await canvas.findByRole("button", { name: /^Corner 1 of 8/ });
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }));
    await canvas.findByRole("button", { name: /^Middle of the Circle/ });
    await settled();
  },
});

/** A border that runs through itself has no inside, so it can't be saved. */
export const Crossed = meta.story({
  name: "Crossed Border",
  args: {
    defaultValue: {
      label: "Upstate",
      border: [
        [-76, 42],
        [-74, 43],
        [-74, 42],
        [-76, 43],
      ],
    },
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText(/The border crosses itself/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Save Area" }));
    await expect(args.onSave).not.toHaveBeenCalled();
    await settled();
  },
});
