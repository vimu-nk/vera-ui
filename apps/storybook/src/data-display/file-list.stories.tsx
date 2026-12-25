import { FileList, type FileListItem, Lozenge } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { ago, vehiclePhotos } from "./data";

const files: FileListItem[] = [
  {
    id: "1",
    name: "Employment-Contract-Nicole-Parker-Final-Signed-2026.pdf",
    href: "#contract",
    size: 2_410_000,
    by: "Alice Whitman",
    date: ago(3),
    end: <Lozenge tone="success">Signed</Lozenge>,
  },
  {
    id: "2",
    name: "Side Panel Dent.jpg",
    href: vehiclePhotos[1]?.src,
    size: 820_000,
    by: "Roger Bennett",
    date: ago(0, 5),
  },
  {
    id: "3",
    name: "OSM-9423.jpg",
    href: vehiclePhotos[2]?.src,
    size: 764_000,
    by: "Isabel Shaw",
    date: ago(1),
  },
  {
    id: "4",
    name: "Overtime December.xlsx",
    href: "#overtime",
    size: 48_200,
    by: "Diana Foster",
    date: ago(12),
  },
  { id: "5", name: "Old Records.zip", size: 1_240_000_000, by: "Import Service", date: ago(80) },
];

const meta = preview.meta({
  title: "Data Display/File List",
  component: FileList,
  parameters: { layout: "padded" },
  args: { files, label: "Files" },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
});

function Removable() {
  const [list, setList] = useState(files);
  return (
    <FileList
      files={list}
      label="Files"
      onRemove={(id) => setList(list.filter((file) => file.id !== id))}
    />
  );
}
/** Long names keep their ending. Pictures open in the Image Viewer, the rest in a new tab. */
export const Default = meta.story({
  render: () => <Removable />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Remove Old Records.zip" }));
    await userEvent.click(await screen.findByRole("button", { name: "Remove" }));
    await waitFor(() => expect(canvas.queryByText("Old Records.zip")).toBeNull());
    await userEvent.click(canvas.getByRole("button", { name: "Side Panel Dent.jpg" }));
    const viewer = await screen.findByRole("dialog", { name: "Side Panel Dent.jpg" });
    await expect(viewer).toBeVisible();
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});

export const Empty = meta.story({ args: { files: [] } });
