import { Bell, CalendarCheck, House, Money, Plus, Question, Users } from "@phosphor-icons/react";
import {
  AccountMenu,
  AppHeader,
  AppHeaderAction,
  BottomNavigation,
  Breadcrumbs,
  Button,
  CommandPalette,
  type DensityChoice,
  Lozenge,
  Pagination,
  PinButton,
  PinnedAndRecent,
  RecordPager,
  SideNavigation,
  SideNavigationProvider,
  StepTransition,
  Tabs,
  type ThemeChoice,
  usePinnedAndRecent,
  WorkspaceSwitcher,
  type WorkspaceTab,
  WorkspaceTabs,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { recordIcons, records, sections, VeraMark, workspaces } from "./data";
import { StoryRouter } from "./router";

const meta = preview.meta({
  title: "Navigation/Everything Together",
  parameters: { layout: "fullscreen" },
});

const people = [
  {
    id: "nicole",
    name: "Nicole Parker",
    role: "Payroll Manager",
    team: "Finance",
    leave: "9 days",
  },
  { id: "roger", name: "Roger Bennett", role: "Driver", team: "Operations", leave: "4 days" },
  { id: "diana", name: "Diana Foster", role: "Accountant", team: "Finance", leave: "11 days" },
  { id: "isabel", name: "Isabel Shaw", role: "Store Keeper", team: "Operations", leave: "2 days" },
  {
    id: "theresa",
    name: "Theresa Johnson",
    role: "Recruiter",
    team: "People",
    leave: "7 days",
  },
];

function Shell({ path, go }: { path: string; go: (path: string) => void }) {
  const [workspace, setWorkspace] = useState("new-york");
  const [searching, setSearching] = useState(false);
  const [theme, setTheme] = useState<ThemeChoice>("system");
  const [density, setDensity] = useState<DensityChoice>("default");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<WorkspaceTab[]>([
    { id: "employees", label: "Employees", href: "employees", icon: Users, fixed: true },
  ]);

  const index = people.findIndex((p) => path === `person/${p.id}`);
  const person = people[index];
  const record = person
    ? { id: person.id, label: person.name, href: `person/${person.id}`, kind: "person" }
    : null;
  const lists = usePinnedAndRecent({
    current: record,
    initial: { pinned: [records.inv2087, records.wp].flatMap((r) => (r ? [r] : [])) },
  });
  const area = person ? "employees" : path;
  const areaLabel =
    sections
      .flatMap((s) => s.items.flatMap((i) => [i, ...(i.items ?? [])]))
      .find((i) => i.id === area)?.label ?? "Home";

  const visit = (to: string) => {
    const next = people.find((p) => to === `person/${p.id}`);
    if (next) {
      setOpen((list) =>
        list.some((tab) => tab.id === next.id)
          ? list
          : [...list, { id: next.id, label: next.name, href: to }],
      );
    }
    go(to);
  };

  return (
    <SideNavigationProvider>
      <div className="flex h-dvh min-h-[720px] flex-col bg-background text-text-primary">
        <AppHeader
          logo={<VeraMark />}
          product="Vera People"
          environment={{ label: "Test" }}
          search={{ onOpen: () => setSearching(true) }}
          actions={
            <>
              <AppHeaderAction icon={Plus} label="Create" className="max-md:hidden" />
              <AppHeaderAction icon={Question} label="Help" className="max-md:hidden" />
              <AppHeaderAction icon={Bell} label="Notifications" count={3} countLabel="unread" />
            </>
          }
          account={
            <AccountMenu
              name="Nicole Parker"
              email="nicole@example.com"
              theme={theme}
              onThemeChange={setTheme}
              density={density}
              onDensityChange={setDensity}
              onSignOut={() => {}}
            />
          }
        />
        <div className="flex min-h-0 flex-1">
          <SideNavigation
            sections={sections}
            current={area}
            resizable
            header={
              <WorkspaceSwitcher
                label="Company"
                workspaces={workspaces}
                value={workspace}
                onValueChange={setWorkspace}
              />
            }
          >
            <PinnedAndRecent state={lists} current={record?.id} icons={recordIcons} />
          </SideNavigation>
          <div className="flex min-w-0 flex-1 flex-col">
            <WorkspaceTabs
              className="max-md:hidden"
              tabs={open}
              current={person?.id ?? area}
              onClose={(ids, next) => {
                setOpen((list) => list.filter((tab) => !ids.includes(tab.id)));
                if (next) go(open.find((tab) => tab.id === next)?.href ?? "employees");
              }}
            />
            <main
              id="main"
              className="min-h-0 flex-1 overflow-y-auto px-page-margin py-5 outline-none max-md:pb-24"
            >
              <div className="flex items-center justify-between gap-4">
                <Breadcrumbs
                  items={[
                    { label: "Home", href: "home", icon: House },
                    ...(person
                      ? [{ label: "Employees", href: "employees" }, { label: person.name }]
                      : [{ label: areaLabel }]),
                  ]}
                />
                {person && (
                  <RecordPager
                    noun="Employee"
                    size="sm"
                    position={index + 1}
                    total={people.length}
                    onPrevious={
                      index > 0 ? () => visit(`person/${people[index - 1]?.id}`) : undefined
                    }
                    onNext={
                      index < people.length - 1
                        ? () => visit(`person/${people[index + 1]?.id}`)
                        : undefined
                    }
                  />
                )}
              </div>
              {person && record ? (
                <StepTransition step={index} className="mt-2">
                  <div className="flex items-center gap-2">
                    <h1 className="type-heading-04">{person.name}</h1>
                    <PinButton record={record} state={lists} />
                    <Lozenge tone="success">Active</Lozenge>
                  </div>
                  <Tabs
                    className="mt-3"
                    aria-label="Employee Details"
                    items={[
                      {
                        value: "profile",
                        label: "Profile",
                        content: <Row a="Role" b={person.role} />,
                      },
                      {
                        value: "leave",
                        label: "Leave",
                        count: 2,
                        content: <Row a="Vacation Left" b={person.leave} />,
                      },
                      { value: "team", label: "Team", content: <Row a="Team" b={person.team} /> },
                    ]}
                  />
                </StepTransition>
              ) : (
                <div className="mt-2">
                  <h1 className="type-heading-04">{areaLabel}</h1>
                  {area === "employees" ? (
                    <>
                      <ul className="mt-4 divide-y divide-border-subtle-01 rounded-container border border-border-subtle-01 bg-layer-01">
                        {people.map((p) => (
                          <li key={p.id} className="flex h-11 items-center gap-4 px-4">
                            <button
                              type="button"
                              onClick={() => visit(`person/${p.id}`)}
                              className="cursor-pointer type-body-compact-01 font-medium text-link-text hover:underline"
                            >
                              {p.name}
                            </button>
                            <span className="ms-auto type-body-compact-01 text-text-secondary max-md:hidden">
                              {p.role}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <Pagination
                        className="mt-3"
                        page={page}
                        pageSize={5}
                        total={86}
                        noun="employees"
                        onPageChange={setPage}
                      />
                    </>
                  ) : (
                    <div className="mt-4">
                      <Button onClick={() => go("employees")}>Go to Employees</Button>
                    </div>
                  )}
                </div>
              )}
            </main>
          </div>
        </div>
        <BottomNavigation
          current={area}
          items={[
            { id: "home", label: "Home", icon: House, href: "home" },
            {
              id: "approvals",
              label: "Approvals",
              icon: CalendarCheck,
              href: "approvals",
              count: 12,
              countLabel: "waiting for you",
            },
            { id: "employees", label: "People", icon: Users, href: "employees" },
            { id: "payroll", label: "Payroll", icon: Money, href: "payroll" },
          ]}
        />
      </div>
      <CommandPalette
        open={searching}
        onOpenChange={setSearching}
        items={people.map((p) => ({
          id: p.id,
          label: p.name,
          group: "Employees",
          hint: p.role,
          onSelect: () => visit(`person/${p.id}`),
        }))}
      />
    </SideNavigationProvider>
  );
}

function Row({ a, b }: { a: string; b: string }) {
  return (
    <dl className="grid max-w-md grid-cols-[10rem_1fr] type-body-compact-01">
      <dt className="text-text-secondary">{a}</dt>
      <dd>{b}</dd>
    </dl>
  );
}

/** The whole shell, working: open people, pin one, step through them, fold the navigation. */
export const Default = meta.story({
  render: () => (
    <StoryRouter start="employees">{(path, go) => <Shell path={path} go={go} />}</StoryRouter>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Nicole Parker" }));
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Nicole Parker");
    await userEvent.click(screen.getByRole("button", { name: "Next Employee" }));
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Roger Bennett");
    await expect(
      within(screen.getByRole("navigation", { name: "Open Records" })).getAllByRole("link"),
    ).toHaveLength(3);
    await expect(
      within(screen.getByRole("region", { name: "Recent" })).getAllByRole("link")[0],
    ).toHaveTextContent("Roger Bennett");
    // Half-faded text would fail the contrast check.
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
  },
});
