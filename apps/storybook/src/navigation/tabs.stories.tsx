import { CalendarCheck, FileText, Money, User } from "@phosphor-icons/react";
import { Button, type TabItem, Tabs } from "@vera-ui/react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navigation/Tabs",
  component: Tabs,
  parameters: { layout: "padded" },
});

function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid max-w-md grid-cols-[9rem_1fr] gap-y-2 type-body-compact-01">
      {rows.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="text-text-secondary">{term}</dt>
          <dd className="text-text-primary">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const items: TabItem[] = [
  {
    value: "profile",
    label: "Profile",
    icon: User,
    content: (
      <Facts
        rows={[
          ["Role", "Payroll Manager"],
          ["Department", "Finance"],
          ["Started", "March 4, 2021"],
        ]}
      />
    ),
  },
  {
    value: "leave",
    label: "Leave",
    icon: CalendarCheck,
    count: 2,
    countLabel: "requests",
    content: (
      <Facts
        rows={[
          ["Annual", "9 of 14 days left"],
          ["Casual", "3 of 7 days left"],
        ]}
      />
    ),
  },
  {
    value: "pay",
    label: "Pay",
    icon: Money,
    content: (
      <Facts
        rows={[
          ["Basis", "Monthly"],
          ["Next Run", "December 25, 2026"],
        ]}
      />
    ),
  },
  {
    value: "documents",
    label: "Documents",
    icon: FileText,
    count: 14,
    countLabel: "files",
    content: <Facts rows={[["Contract", "Signed March 1, 2021"]]} />,
  },
];

/** Arrow keys move between tabs. The marker glides and the panel eases in from that side. */
export const Default = meta.story({
  args: { items, "aria-label": "Employee Details" },
  play: async () => {
    await userEvent.click(screen.getByRole("tab", { name: /Leave/ }));
    await expect(screen.getByRole("tabpanel")).toHaveTextContent("9 of 14 days left");
    await userEvent.keyboard("{ArrowRight}");
    await expect(screen.getByRole("tab", { name: "Pay" })).toHaveAttribute("aria-selected", "true");
    await expect(screen.getByRole("tabpanel")).toHaveTextContent("December 25, 2026");
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
  },
});

const many: TabItem[] = [
  "Overview",
  "Line Items",
  "Payments",
  "Delivery",
  "Approvals",
  "Documents",
  "Notes",
  "History",
].map((label) => ({
  value: label.toLowerCase().replace(" ", "-"),
  label,
  content: <p className="type-body-01 text-text-secondary">{label} for Invoice 2087.</p>,
}));

/** Tabs that do not fit go into More. One chosen from there takes the last place in the row. */
export const Overflow = meta.story({
  render: () => (
    <div className="max-w-lg">
      <Tabs items={many} aria-label="Invoice" end={<Button size="sm">Send</Button>} />
    </div>
  ),
  play: async () => {
    await waitFor(() => expect(screen.getAllByRole("tab").length).toBeLessThan(many.length));
    await userEvent.click(screen.getByRole("button", { name: "More" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "History" }));
    await expect(screen.getByRole("tab", { name: "History" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(screen.getByRole("tabpanel")).toHaveTextContent("History for Invoice 2087.");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
  },
});

/** Down the side, for settings with many parts. */
export const Vertical = meta.story({
  args: { items, orientation: "vertical", "aria-label": "Employee Details" },
  play: async () => {
    await userEvent.click(screen.getByRole("tab", { name: "Profile" }));
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(screen.getByRole("tab", { name: "Pay" })).toHaveAttribute("aria-selected", "true");
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
  },
});

/** One tab that cannot be used yet. */
export const Disabled = meta.story({
  args: {
    "aria-label": "Employee Details",
    items: items.map((item) => (item.value === "pay" ? { ...item, disabled: true } : item)),
  },
});
