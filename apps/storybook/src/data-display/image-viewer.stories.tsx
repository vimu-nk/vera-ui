import { Button, ImageGallery, ImageViewer, type ViewerImage } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { vehiclePhotos } from "./data";

const meta = preview.meta({
  title: "Data Display/Image Viewer",
  component: ImageGallery,
  args: { images: vehiclePhotos, label: "Vehicle Photos", size: "lg" },
});

const still = () =>
  waitFor(() =>
    expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
  );

/**
 * Press a picture: it grows into the viewer and shrinks back when closed. Zoom with the wheel,
 * a pinch, a double click or + and -.
 */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "PEN-9670 Dent.jpg" }));
    await screen.findByRole("dialog", { name: "PEN-9670 Dent.jpg" });
    await still();
    await userEvent.keyboard("{ArrowRight}");
    await screen.findByRole("dialog", { name: "OSM-9423 Right Side.jpg" });
    await userEvent.keyboard("+");
    await expect(screen.getByText("150%")).toBeInTheDocument();
    await userEvent.keyboard("0");
    await expect(screen.getByText("100%")).toBeInTheDocument();
    await still();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});

export const MoreThanFit = meta.story({ name: "Shows Only Three", args: { max: 3, size: "md" } });

interface OpenProps {
  images: readonly ViewerImage[];
  label: string;
  /** On the Docs page it waits for a press, or it would cover the page. */
  start: boolean;
}

function Open({ images, label, start }: OpenProps) {
  const [open, setOpen] = useState(start);
  const [index, setIndex] = useState(0);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{label}</Button>
      <ImageViewer
        images={images}
        open={open}
        onOpenChange={setOpen}
        index={index}
        onIndexChange={setIndex}
      />
    </>
  );
}
export const Opened = meta.story({
  render: (_, { viewMode }) => (
    <Open images={vehiclePhotos} label="Open Photos" start={viewMode !== "docs"} />
  ),
  play: async () => {
    await screen.findByRole("dialog");
    await still();
  },
});

export const CannotLoad = meta.story({
  render: (_, { viewMode }) => (
    <Open
      start={viewMode !== "docs"}
      label="Open a Broken Photo"
      images={[{ id: "x", src: "data:image/png;base64,broken", alt: "Bay 3", name: "Bay 3.jpg" }]}
    />
  ),
  play: async () => {
    await expect(await screen.findByRole("button", { name: "Try Again" })).toBeVisible();
    await still();
  },
});
