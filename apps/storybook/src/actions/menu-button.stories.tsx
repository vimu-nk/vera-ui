import {
  Archive,
  Copy,
  FileCsv,
  FilePdf,
  FileXls,
  PencilSimple,
  Trash,
} from "@phosphor-icons/react";
import {
  Icon,
  MenuButton,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
  OverflowMenu,
  SplitButton,
} from "@vera-ui/react";
import { expect, fn, screen, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Actions/Menu Button",
  component: MenuButton,
  args: { label: "Export", children: null },
});

const onExport = fn();

export const Default = meta.story({
  render: ({ children: _none, ...args }) => (
    <MenuButton {...args}>
      <MenuItem icon={<Icon icon={FileCsv} />} onClick={() => onExport("csv")}>
        CSV
      </MenuItem>
      <MenuItem icon={<Icon icon={FileXls} />} onClick={() => onExport("xlsx")}>
        Excel Workbook
      </MenuItem>
      <MenuItem icon={<Icon icon={FilePdf} />} onClick={() => onExport("pdf")}>
        PDF Report
      </MenuItem>
    </MenuButton>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Export" });
    await userEvent.click(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Excel Workbook" }));
    await expect(onExport).toHaveBeenCalledWith("xlsx");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});

const onSave = fn();
const onDraft = fn();

export const Split = meta.story({
  name: "Split Button",
  render: () => (
    <SplitButton
      onClick={onSave}
      menu={
        <>
          <MenuItem onClick={onDraft}>Save as Draft</MenuItem>
          <MenuItem>Save and Close</MenuItem>
          <MenuItem shortcut={["mod", "shift", "s"]}>Save as Template</MenuItem>
        </>
      }
    >
      Save Timesheet
    </SplitButton>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save Timesheet" }));
    await expect(onSave).toHaveBeenCalledOnce();
    await userEvent.click(canvas.getByRole("button", { name: "More Options" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Save as Draft" }));
    await expect(onDraft).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});

export const SplitVariants = meta.story({
  name: "Split Button variants",
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      {(["primary", "secondary", "subtle", "danger"] as const).map((variant) => (
        <SplitButton
          key={variant}
          variant={variant}
          menuLabel={`More ${variant} Options`}
          menu={<MenuItem>Another Way</MenuItem>}
        >
          {variant === "danger" ? "Remove" : "Approve"}
        </SplitButton>
      ))}
    </div>
  ),
});

const onDelete = fn();

export const Overflow = meta.story({
  name: "Overflow Menu",
  render: () => (
    <div className="flex w-96 items-center justify-between rounded-container border border-border-subtle-01 bg-layer-01 py-2 ps-4 pe-2">
      <div>
        <div className="type-heading-compact-01">Bay 4: Toyota Hiace</div>
        <div className="type-helper-01 text-text-secondary">Oil service, due 2:30 PM</div>
      </div>
      <OverflowMenu label="Actions for Bay 4">
        <MenuItem icon={<Icon icon={PencilSimple} />} shortcut={["e"]}>
          Edit Booking
        </MenuItem>
        <MenuItem icon={<Icon icon={Copy} />}>Duplicate</MenuItem>
        <MenuItem icon={<Icon icon={Archive} />}>Archive</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<Icon icon={Trash} />} tone="danger" onClick={onDelete}>
          Cancel Booking
        </MenuItem>
      </OverflowMenu>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions for Bay 4" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Cancel Booking" }));
    await expect(onDelete).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});

export const Grouped = meta.story({
  name: "With groups",
  render: () => (
    <MenuButton label="Assign" variant="secondary">
      <MenuGroup>
        <MenuGroupLabel>Payroll Team</MenuGroupLabel>
        <MenuItem>Nicole Parker</MenuItem>
        <MenuItem>Arthur Reed</MenuItem>
      </MenuGroup>
      <MenuSeparator />
      <MenuGroup>
        <MenuGroupLabel>Finance Team</MenuGroupLabel>
        <MenuItem>Grace Oakley</MenuItem>
        <MenuItem disabled>Tom Beckett (on leave)</MenuItem>
      </MenuGroup>
    </MenuButton>
  ),
});
