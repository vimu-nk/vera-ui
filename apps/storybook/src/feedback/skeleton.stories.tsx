import { Skeleton, SkeletonCircle, SkeletonGroup, SkeletonText } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Skeleton",
  component: SkeletonGroup,
  args: { label: "Loading Employee", children: null },
});

export const Card = meta.story({
  name: "Employee Card",
  render: () => (
    <SkeletonGroup
      label="Loading Employee"
      className="flex w-80 flex-col gap-4 rounded-container border border-border-subtle-01 bg-layer-01 p-4"
    >
      <div className="flex items-center gap-3">
        <SkeletonCircle size={40} />
        <div className="flex-1">
          <SkeletonText lines={2} variant="label" lastLineWidth="50%" index={1} />
        </div>
      </div>
      <SkeletonText lines={3} index={3} />
      <Skeleton height={32} width={120} index={6} />
    </SkeletonGroup>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("Loading Employee");
  },
});

export const Table = meta.story({
  name: "Table Rows",
  render: () => (
    <SkeletonGroup label="Loading Invoices" className="w-[32rem] max-w-full">
      {Array.from({ length: 5 }, (_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: placeholder rows
          key={i}
          className="grid grid-cols-[2fr_1fr_1fr] gap-6 border-b border-border-subtle-01 py-3"
        >
          <Skeleton height={14} index={i} />
          <Skeleton height={14} width="70%" index={i} />
          <Skeleton height={14} width="50%" index={i} />
        </div>
      ))}
    </SkeletonGroup>
  ),
});
