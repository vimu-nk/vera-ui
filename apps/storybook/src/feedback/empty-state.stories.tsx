import { Plus } from "@phosphor-icons/react";
import { Button, EmptyState, Icon, Link } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Empty State",
  component: EmptyState,
  args: {
    kind: "first-use",
    title: "No Employees Yet",
    children: "Add people one by one, or import a spreadsheet of your whole team.",
    actions: (
      <>
        <Button startIcon={<Icon icon={Plus} />}>Add Employee</Button>
        <Button variant="secondary">Import Spreadsheet</Button>
      </>
    ),
  },
});

export const FirstUse = meta.story({
  name: "First Use",
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "No Employees Yet" })).toBeVisible();
  },
});

export const NoResults = meta.story({
  name: "No Results",
  args: {
    kind: "no-results",
    title: "No Vehicles Match",
    children:
      "Nothing matches “bay 9” with the Overdue filter. Try other words or clear the filters.",
    actions: <Button variant="secondary">Clear Filters</Button>,
  },
});

export const AllDone = meta.story({
  name: "All Done",
  args: {
    kind: "all-done",
    title: "No Approvals Waiting",
    children: undefined,
    actions: undefined,
  },
});

export const NoAccess = meta.story({
  name: "No Access",
  args: {
    kind: "no-access",
    title: "Payroll Is Restricted",
    children: "Only HR admins can see payroll. Ask your HR admin if you need access.",
    actions: <Link href="#request">Request Access</Link>,
  },
});

export const InACard = meta.story({
  name: "Small, Inside a Card",
  args: {
    size: "sm",
    kind: "no-results",
    title: "No Exams This Week",
    children: undefined,
    actions: undefined,
  },
  render: (args) => (
    <div className="w-80 rounded-container border border-border-subtle-01 bg-layer-01">
      <div className="border-b border-border-subtle-01 px-4 py-3 type-heading-compact-01">
        Upcoming Exams
      </div>
      <EmptyState {...args} headingLevel={3} />
    </div>
  ),
});
