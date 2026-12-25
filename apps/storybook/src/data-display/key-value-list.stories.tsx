import {
  FormattedValue,
  KeyValueList,
  Lozenge,
  Person,
  RelativeTime,
  SensitiveValue,
} from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { ago, faces } from "./data";

const meta = preview.meta({
  title: "Data Display/Key-Value List",
  component: KeyValueList,
  parameters: { layout: "padded" },
  args: {
    columns: 3,
    items: [
      { label: "Employee Number", value: "E-10482", copy: "E-10482" },
      { label: "Status", value: <Lozenge tone="success">Active</Lozenge> },
      { label: "Line Manager", value: <Person name="Kevin Mason" size="sm" /> },
      { label: "Start Date", value: "March 14, 2022" },
      { label: "Salary", value: <SensitiveValue label="Salary" value="$2,450.00" /> },
      { label: "End Date", value: null },
      {
        label: "Notice Period",
        value: <FormattedValue value={30} type="unit" unit="day" />,
        info: "The days between giving notice and the last working day.",
      },
      { label: "Address", value: "42 Temple Street, Newark, NJ 07102", wide: true },
    ],
  },
});

/** Empty values show a dash that screen readers hear as "Not set". */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Not set")).toBeInTheDocument();
    await expect(canvas.getByText("Employee Number").tagName).toBe("DT");
  },
});

export const Beside = meta.story({
  args: {
    layout: "beside",
    columns: 1,
    items: [
      { label: "Invoice", value: "INV-2087", copy: "INV-2087" },
      { label: "Customer", value: "Lansdowne Traders" },
      { label: "Owner", value: <Person name="Diana Foster" image={faces.diana} size="sm" /> },
      { label: "Due", value: <RelativeTime date={ago(2)} /> },
      { label: "Total", value: <FormattedValue value={12485} type="currency" /> },
    ],
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
});
