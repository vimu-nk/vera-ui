import { PhotoEditor } from "@vera-ui/react";
import { expect, fn, screen, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";

/** A picture made on the spot: a face-like mark left of the middle, so a wrong crop shows. */
async function picture(width = 600, height = 400, type = "image/jpeg"): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d") as CanvasRenderingContext2D;
  pen.fillStyle = "rgb(120, 160, 200)";
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = "rgb(200, 40, 40)";
  pen.fillRect(0, 0, width / 4, height);
  pen.fillStyle = "rgb(250, 220, 190)";
  pen.beginPath();
  pen.arc(width / 2, height / 2, height / 4, 0, 7);
  pen.fill();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type));
  return new File([blob as Blob], "me at the lake.jpg", { type });
}

/** The color of one spot of a saved photo, as shares of its width and height. */
async function colorAt(file: File, x: number, y: number): Promise<number[]> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const pen = canvas.getContext("2d") as CanvasRenderingContext2D;
  pen.drawImage(bitmap, 0, 0);
  return [...pen.getImageData(x * bitmap.width, y * bitmap.height, 1, 1).data];
}

const saved = (onSave: unknown) => (onSave as ReturnType<typeof fn>).mock.lastCall?.[0] as File;

const meta = preview.meta({
  title: "Forms/Photo Editor",
  component: PhotoEditor,
  args: { name: "Nicole Parker", onSave: fn(), onRemove: fn() },
});

/** Without a photo, the initials show. Choose a file, or drop one on the avatar. */
export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.upload(
      canvas.getByLabelText("Add Photo", { selector: "input" }),
      await picture(),
    );
    const dialog = await screen.findByRole("dialog", { name: "Adjust Photo" });
    const stage = within(dialog).getByRole("group", { name: "Photo" });
    await waitFor(() => expect(stage).toHaveFocus());
    // All the way to the left edge of the photo, and no farther: the frame is never empty.
    await userEvent.keyboard("{ArrowRight>12/}");
    await userEvent.click(within(dialog).getByRole("button", { name: "Save Photo" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const file = saved(args.onSave);
    await expect(file.name).toBe("me at the lake.jpg");
    await expect((await createImageBitmap(file)).width).toBe(512);
    const [red = 0, green = 0] = await colorAt(file, 0.02, 0.5);
    await expect(red - green).toBeGreaterThan(100);
    await waitFor(() => expect(canvas.getByRole("button", { name: "Change Photo" })).toBeVisible());
    await userEvent.click(canvas.getByRole("button", { name: "Remove Photo" }));
    await expect(args.onRemove).toHaveBeenCalledOnce();
    await expect(canvas.getByRole("button", { name: "Add Photo" })).toHaveFocus();
  },
});

/** The window, with a photo that was turned and zoomed. */
export const Adjusting = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.upload(
      canvas.getByLabelText("Add Photo", { selector: "input" }),
      await picture(),
    );
    const dialog = await screen.findByRole("dialog", { name: "Adjust Photo" });
    const stage = within(dialog).getByRole("group", { name: "Photo" });
    await waitFor(() => expect(stage).toHaveFocus());
    await userEvent.keyboard("{ArrowRight>12/}");
    // The red edge was on the left, so a quarter turn to the right brings it to the top.
    await userEvent.click(within(dialog).getByRole("button", { name: "Rotate" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Save Photo" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const [red = 0, green = 0] = await colorAt(saved(args.onSave), 0.5, 0.02);
    await expect(red - green).toBeGreaterThan(100);
    await userEvent.upload(
      canvas.getByLabelText("Change Photo", { selector: "input" }),
      await picture(),
    );
    const again = await screen.findByRole("dialog", { name: "Adjust Photo" });
    await waitFor(() => expect(within(again).getByRole("group", { name: "Photo" })).toHaveFocus());
    await userEvent.keyboard("+++++");
    await waitFor(() => expect(within(again).getByText("150%")).toBeVisible());
    await settled();
  },
});

/** While it is sent, the window stays. If it fails, people can try again and lose nothing. */
export const NotSaved = meta.story({
  args: { onSave: fn(() => Promise.reject(new Error("No connection"))) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.upload(
      canvas.getByLabelText("Add Photo", { selector: "input" }),
      await picture(),
    );
    const dialog = await screen.findByRole("dialog", { name: "Adjust Photo" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Save Photo" }));
    await waitFor(() =>
      expect(within(dialog).getByText("The photo wasn't saved. Try again.")).toBeVisible(),
    );
    await expect(within(dialog).getByRole("button", { name: "Save Photo" })).toBeEnabled();
    await settled();
  },
});

/** A file that isn't a picture, or is too large, is caught before the window opens. */
export const WrongFile = meta.story({
  args: { maxSize: 200_000 },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText("Add Photo", { selector: "input" });
    await userEvent.upload(
      input,
      new File([new Uint8Array(300_000)], "big.jpg", { type: "image/jpeg" }),
    );
    await waitFor(() => expect(canvas.getAllByText(/is larger than/)[0]).toBeVisible());
    await userEvent.upload(input, new File(["text"], "notes.jpg", { type: "image/jpeg" }));
    await waitFor(() => expect(canvas.getAllByText(/can't be opened as a photo/)[0]).toBeVisible());
    await expect(screen.queryByRole("dialog")).toBeNull();
  },
});

/** Companies and teams are square, and a PNG logo keeps its see-through parts. */
export const Company = meta.story({
  args: { name: "Lansdowne Traders", kind: "thing", onRemove: undefined },
  play: async ({ canvas, userEvent }) => {
    await userEvent.upload(
      canvas.getByLabelText("Add Photo", { selector: "input" }),
      await picture(300, 300, "image/png"),
    );
    await screen.findByRole("dialog", { name: "Adjust Photo" });
    await settled();
  },
});

/** People without a photo can make a portrait. The first try fails here, and nothing is lost. */
export const APortraitInstead = meta.story({
  args: { onSavePortrait: fn() },
  play: async ({ args, canvas, userEvent }) => {
    (args.onSavePortrait as ReturnType<typeof fn>)
      .mockReset()
      .mockImplementationOnce(() => Promise.reject(new Error("No connection")));
    await userEvent.click(canvas.getByRole("button", { name: "Make a Portrait" }));
    const dialog = await screen.findByRole("dialog", { name: "Your Portrait" });
    await userEvent.click(within(dialog).getByRole("radio", { name: "Olive" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Save Portrait" }));
    await waitFor(() =>
      expect(within(dialog).getByText("The portrait wasn't saved. Try again.")).toBeVisible(),
    );
    await userEvent.click(within(dialog).getByRole("button", { name: "Save Portrait" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await expect(args.onSavePortrait).toHaveBeenLastCalledWith(
      expect.objectContaining({ skin: "olive" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Change Portrait" }));
    const again = await screen.findByRole("dialog", { name: "Your Portrait" });
    await expect(within(again).getByRole("radio", { name: "Olive" })).toBeChecked();
    await expect(within(again).getByRole("button", { name: "Save Portrait" })).toBeEnabled();
    await userEvent.click(within(again).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Remove Portrait" }));
    await expect(canvas.getByRole("button", { name: "Make a Portrait" })).toBeVisible();
  },
});
