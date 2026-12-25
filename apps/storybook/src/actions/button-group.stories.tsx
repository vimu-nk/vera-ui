import { DownloadSimple, Printer, ShareNetwork } from "@phosphor-icons/react";
import { Button, ButtonGroup, Icon, IconButton } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Actions/Button Group",
  component: ButtonGroup,
});

export const Spaced = meta.story({
  render: () => (
    <ButtonGroup aria-label="Form Actions">
      <Button>Submit Claim</Button>
      <Button variant="secondary">Save Draft</Button>
      <Button variant="ghost">Cancel</Button>
    </ButtonGroup>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Form Actions" })).toBeVisible();
  },
});

export const Attached = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <ButtonGroup attached aria-label="Calendar View">
        <Button variant="secondary">Day</Button>
        <Button variant="secondary">Week</Button>
        <Button variant="secondary">Month</Button>
      </ButtonGroup>
      <ButtonGroup attached aria-label="Share Report">
        <Button variant="secondary" startIcon={<Icon icon={DownloadSimple} />}>
          Download
        </Button>
        <IconButton variant="secondary" icon={Printer} label="Print" />
        <IconButton variant="secondary" icon={ShareNetwork} label="Share" />
      </ButtonGroup>
    </div>
  ),
});
