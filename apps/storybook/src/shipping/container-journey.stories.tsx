import { ChartFrame } from "@vera-ui/react";
import { ContainerJourney } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { journey } from "./data";

const meta = preview.meta({
  title: "Shipping/Container Journey",
  component: ContainerJourney,
  parameters: { layout: "padded" },
  args: { steps: journey },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame
      title="Where the Containers Are"
      help="Each step is as wide as the days it takes and as high as the containers in it."
      footer="Asia to Europe, last 90 days"
    >
      <ContainerJourney steps={journey} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(
        "One round trip takes 44 days, with 15,650 containers on the way. Discharged takes 2.5 days longer than planned.",
      ),
    ).toBeVisible();
  },
});
