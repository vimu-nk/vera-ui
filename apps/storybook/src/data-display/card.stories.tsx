import { DotsThree, Student, Truck } from "@phosphor-icons/react";
import {
  AvatarGroup,
  Card,
  CardGrid,
  FormattedValue,
  IconButton,
  KeyValueList,
  Lozenge,
  RelativeTime,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { ago, room, team, vehiclePhotos } from "./data";

const onPress = fn();

const meta = preview.meta({
  title: "Data Display/Card",
  component: Card,
  parameters: { layout: "padded" },
  args: { title: "Meeting Room 2" },
});

const van = vehiclePhotos[2]?.src;

/** The whole card is the target, and its other buttons still work by themselves. */
export const Default = meta.story({
  render: () => (
    <div className="w-80">
      <Card
        eyebrow="OSM-9423"
        title="Delivery Van 4"
        image={van}
        status={<Lozenge tone="warning">Service Due</Lozenge>}
        onPress={onPress}
        actions={<IconButton icon={DotsThree} label="More Actions" size="sm" />}
        footer={
          <>
            Checked <RelativeTime date={ago(0, 4)} />
          </>
        }
      >
        <KeyValueList
          layout="beside"
          items={[
            { label: "Driver", value: "Roger Bennett" },
            {
              label: "Distance",
              value: <FormattedValue value={48210} type="unit" unit="kilometer" />,
            },
          ]}
        />
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Delivery Van 4/ }));
    await expect(onPress).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("button", { name: "More Actions" }));
    await expect(onPress).toHaveBeenCalledOnce();
  },
});

const rooms = [
  { id: "1", title: "Meeting Room 1", image: room("#35506e", "#d8b184", "#7d97b3"), seats: 6 },
  { id: "2", title: "Meeting Room 2", image: room("#2f5a55", "#c79b6c", "#82aba5"), seats: 10 },
  { id: "3", title: "Board Room", image: room("#4a3f5e", "#b98a5e", "#9789b3"), seats: 16 },
  { id: "4", title: "Quiet Room", image: room("#5e4a3f", "#d9bd96", "#b39d89"), seats: 2 },
];
function Rooms() {
  const [chosen, setChosen] = useState<string[]>(["2"]);
  return (
    <CardGrid label="Meeting Rooms" minWidth={220}>
      {rooms.map((each) => (
        <Card
          key={each.id}
          title={each.title}
          image={each.image}
          description={`Up to ${each.seats} people, screen and whiteboard.`}
          selected={chosen.includes(each.id)}
          onSelectedChange={(on) =>
            setChosen(on ? [...chosen, each.id] : chosen.filter((id) => id !== each.id))
          }
        />
      ))}
    </CardGrid>
  );
}
export const ChooseFromAGrid = meta.story({
  render: () => <Rooms />,
  play: async ({ canvas }) => {
    const box = canvas.getByRole("checkbox", { name: /Board Room/ });
    // The box stretches over the whole card, so pressing the title presses the box.
    const title = canvas.getByText("Board Room").getBoundingClientRect();
    await expect(document.elementFromPoint(title.left + 4, title.top + 4)).toBe(box);
    await userEvent.click(box);
    await expect(box).toBeChecked();
  },
});

/** A wide banner and a square product each keep their own shape. */
export const OtherRatios = meta.story({
  render: () => (
    <div className="flex items-start gap-4">
      <div className="w-80">
        <Card title="Spring Course" image={van} imageAlt="A wide banner" imageRatio="16/7" />
      </div>
      <div className="w-48">
        <Card title="Hand Truck" image={van} imageAlt="A square picture" imageRatio="1/1" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const ratio = (name: string) => {
      const box = canvas.getByRole("img", { name }).parentElement?.getBoundingClientRect();
      return box ? box.width / box.height : 0;
    };
    await expect(ratio("A wide banner")).toBeCloseTo(16 / 7, 1);
    await expect(ratio("A square picture")).toBeCloseTo(1, 1);
  },
});

export const WithoutAPicture = meta.story({
  render: () => (
    <CardGrid label="Courses" minWidth={260}>
      <Card
        icon={Student}
        eyebrow="ACC 201"
        title="Management Accounting"
        description="Costing, budgets and reading a set of accounts."
        href="#acc-201"
        status={<Lozenge tone="success">Open</Lozenge>}
        footer={<AvatarGroup people={team} total={42} label="Students" size="sm" />}
      />
      <Card
        icon={Truck}
        eyebrow="OPS 110"
        title="Safe Loading"
        description="A half-day course for drivers and store keepers."
        href="#ops-110"
        status={<Lozenge>Full</Lozenge>}
        footer={<AvatarGroup people={team.slice(1)} total={18} label="Students" size="sm" />}
      />
    </CardGrid>
  ),
});

export const Row = meta.story({
  render: () => (
    <div className="max-w-xl">
      <Card
        layout="row"
        eyebrow="Bay 3"
        title="Dent on the Side Panel"
        description="Found at the morning check. Safe to drive, repair booked for Friday."
        image={vehiclePhotos[1]?.src}
        imageAlt="Dent on the side panel, circled"
        href="#damage"
        footer="Reported by Roger Bennett"
      />
    </div>
  ),
});
