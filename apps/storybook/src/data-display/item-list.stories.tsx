import { FileText, Warehouse } from "@phosphor-icons/react";
import {
  Avatar,
  Container,
  FormattedValue,
  ItemList,
  type ItemListItem,
  Lozenge,
  RelativeTime,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { ago, team } from "./data";

const meta = preview.meta({
  title: "Data Display/Item List",
  component: ItemList,
  parameters: { layout: "padded" },
  args: { label: "Leave Requests", items: [] },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
});

const requests: ItemListItem[] = team.slice(0, 5).map((person, i) => ({
  id: person.name,
  title: person.name,
  description: [
    "Vacation, 3 days",
    "Sick leave, 1 day",
    "Vacation, 5 days",
    "Study leave, 2 days",
    "Vacation, 1 day",
  ][i],
  start: <Avatar name={person.name} image={person.image} size="lg" decorative />,
  end: <RelativeTime date={ago(i, 2)} interactive={false} />,
}));

/** In a Container the rows begin right under its title. */
export const InContainer = meta.story({
  name: "In a Container",
  render: () => (
    <div className="max-w-sm">
      <Container title="Waiting for You" padding="none">
        <ItemList
          label="Waiting for You"
          items={[
            { id: "4471", title: "Lansdowne Traders" },
            { id: "4468", title: "Beckett Motors" },
          ]}
        />
      </Container>
    </div>
  ),
  play: async ({ canvas }) => {
    const left = (text: string) => canvas.getByText(text).getBoundingClientRect().left;
    await expect(left("Lansdowne Traders")).toBeCloseTo(left("Waiting for You"), 0);
  },
});

function Single() {
  const [selected, setSelected] = useState<string[]>([requests[0]?.id ?? ""]);
  return (
    <ItemList
      label="Leave Requests"
      items={requests}
      selection="single"
      selected={selected}
      onSelectedChange={setSelected}
      divided={false}
    />
  );
}
/** One row is chosen, for a list beside the details it opens. The needle glides to it. */
export const Default = meta.story({
  render: () => <Single />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("Diana Foster"));
    await expect(canvas.getByRole("button", { name: /Diana Foster/ })).toHaveAttribute(
      "aria-current",
      "true",
    );
  },
});

function Multiple() {
  const [selected, setSelected] = useState<string[]>(["Roger Bennett"]);
  return (
    <ItemList
      label="Leave Requests"
      items={requests}
      selection="multiple"
      selected={selected}
      onSelectedChange={setSelected}
    />
  );
}
export const ChooseSeveral = meta.story({ render: () => <Multiple /> });

export const Links = meta.story({
  args: {
    label: "Invoices",
    items: [
      {
        id: "1",
        title: "INV-2087",
        description: "Lansdowne Traders",
        href: "#2087",
        icon: FileText,
        end: <Lozenge tone="danger">Overdue</Lozenge>,
      },
      {
        id: "2",
        title: "INV-2086",
        description: "Black Tea",
        href: "#2086",
        icon: FileText,
        end: <Lozenge tone="success">Paid</Lozenge>,
      },
      {
        id: "3",
        title: "INV-2085",
        description: "Southern Freight",
        href: "#2085",
        icon: FileText,
        end: <Lozenge>Draft</Lozenge>,
      },
    ],
  },
});

export const PlainWithAmounts = meta.story({
  args: {
    label: "Stock by Warehouse",
    items: [
      { id: "1", title: "New York", icon: Warehouse, end: <FormattedValue value={18240} /> },
      { id: "2", title: "Albany", icon: Warehouse, end: <FormattedValue value={6120} /> },
      { id: "3", title: "Baltimore", icon: Warehouse, end: <FormattedValue value={0} /> },
    ],
  },
});
