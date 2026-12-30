import { DownloadSimple, PencilSimple, Printer, UserMinus, Users } from "@phosphor-icons/react";
import {
  ActionBar,
  Avatar,
  Breadcrumbs,
  Button,
  Container,
  Divider,
  Field,
  GridItem,
  LayoutGrid,
  Lozenge,
  Page,
  PageHeader,
  type PageHeaderProps,
  Prose,
  RecordPager,
  ScrollArea,
  TabNavigation,
  TextArea,
  TextInput,
} from "@vera-ui/react";
import type { ReactElement } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { StoryRouter } from "../navigation/router";
import { invoices, people } from "./data";
import { Rows } from "./views";

const meta = preview.meta({
  title: "Layout/Page",
  component: Page,
  parameters: { layout: "fullscreen" },
});

const header: PageHeaderProps = {
  title: "Diana Foster",
  status: <Lozenge tone="success">Active</Lozenge>,
  media: <Avatar name="Diana Foster" image={people.diana.image} size="xl" decorative />,
  breadcrumbs: (
    <Breadcrumbs items={[{ label: "Employees", href: "employees" }, { label: "Diana Foster" }]} />
  ),
  pager: (
    <RecordPager
      noun="Employee"
      size="sm"
      position={3}
      total={86}
      onPrevious={() => {}}
      onNext={() => {}}
    />
  ),
  action: { id: "edit", label: "Edit Employee", icon: PencilSimple },
  actions: [
    { id: "print", label: "Print", icon: Printer },
    { id: "download", label: "Download", icon: DownloadSimple },
    { id: "team", label: "Change Team", icon: Users },
    { id: "end", label: "End Employment", icon: UserMinus, tone: "danger", menuOnly: true },
  ],
  facts: [
    { label: "Job Title", value: "Accountant" },
    { label: "Team", value: "Finance" },
    { label: "Start Date", value: "March 4, 2019" },
    { label: "Leave Left", value: "11 days" },
  ],
  tabs: (
    <TabNavigation
      aria-label="Employee Pages"
      current="profile"
      items={[
        { id: "profile", label: "Profile", href: "profile" },
        { id: "pay", label: "Pay", href: "pay" },
        { id: "leave", label: "Leave", href: "leave", count: 2 },
        { id: "documents", label: "Documents", href: "documents" },
      ]}
    />
  ),
};

function Frame({ children, height = "h-dvh" }: { children: ReactElement; height?: string }) {
  return (
    <StoryRouter start="profile">
      {() => (
        <main id="scroller" className={`${height} overflow-y-auto bg-background`}>
          {children}
        </main>
      )}
    </StoryRouter>
  );
}

const Sections = ({ names = ["Details", "Address", "Emergency Contact", "Bank Account"] }) =>
  names.map((name) => (
    <Container key={name} title={name} padding="none">
      <Rows list={invoices.slice(0, 5)} onOpen={() => {}} />
    </Container>
  ));

/** Everything a Page Header can hold. Scroll to see it settle into one slim line. */
export const Default = meta.story({
  render: () => (
    <Frame>
      <Page header={<PageHeader {...header} />}>
        <Sections />
      </Page>
    </Frame>
  ),
});

/** Scrolled down: the same title, status and main action, on one line. */
export const Scrolled = meta.story({
  render: () => (
    <Frame>
      <Page header={<PageHeader {...header} />}>
        <Sections />
      </Page>
    </Frame>
  ),
  play: async () => {
    const box = document.getElementById("scroller");
    box?.scrollTo({ top: 420, behavior: "instant" });
    const title = screen.getByRole("heading", { level: 1 });
    await waitFor(() => expect(title.closest("[data-held]")).not.toBeNull());
    await expect(screen.getByRole("button", { name: "Edit Employee" })).toBeVisible();
    await expect(screen.getByRole("navigation", { name: "Employee Pages" })).toBeVisible();
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
  },
});

/** Actions that do not fit fold into More. The main one never does. */
export const NarrowActions = meta.story({
  render: () => (
    <div className="w-[30rem] max-w-full">
      <Frame height="h-[36rem]">
        <Page
          header={
            <PageHeader {...header} title="Diana Foster" facts={undefined} media={undefined} />
          }
        >
          <Sections names={["Details"]} />
        </Page>
      </Frame>
    </div>
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: /More/ }));
    const menu = await screen.findByRole("menu");
    await waitFor(() =>
      expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0),
    );
    await waitFor(() =>
      expect(within(menu).getByRole("menuitem", { name: "End Employment" })).toBeVisible(),
    );
  },
});

/** A form: a calmer width, and an Action Bar that stays in view. */
export const FormWithActionBar = meta.story({
  render: () => (
    <Frame>
      <Page
        width="form"
        header={<PageHeader title="New Employee" description="They get an email to sign in." />}
        footer={
          <ActionBar
            start={<Button variant="ghost">Save as Draft</Button>}
            error="2 fields need your attention."
          >
            <Button variant="secondary">Cancel</Button>
            <Button>Add Employee</Button>
          </ActionBar>
        }
      >
        {["Person", "Job", "Pay"].map((name) => (
          <Container key={name} title={name}>
            <LayoutGrid>
              <GridItem span="half">
                <Field label="First">
                  <TextInput />
                </Field>
              </GridItem>
              <GridItem span="half">
                <Field label="Last">
                  <TextInput />
                </Field>
              </GridItem>
              <GridItem>
                <Field label="Notes" optional>
                  <TextArea />
                </Field>
              </GridItem>
            </LayoutGrid>
          </Container>
        ))}
      </Page>
    </Frame>
  ),
});

/** For text: lines short enough to read with ease. */
export const Reading = meta.story({
  render: () => (
    <Frame>
      <Page width="reading" header={<PageHeader title="Leave Policy" sticky={false} />}>
        <Prose>
          <p>
            Everyone gets 25 days of vacation a year, and can carry 5 over to the next. Ask for
            leave at least a week ahead, so your team can plan around it.
          </p>
          <h2>Public Holidays</h2>
          <p>
            Public holidays do not count as leave. If you work on one, you get a day back within the
            same month.
          </p>
        </Prose>
      </Page>
    </Frame>
  ),
});

const Block = ({ children }: { children: string }) => (
  <div className="flex min-h-20 items-center justify-center rounded-container border border-border-subtle-01 bg-layer-01 p-3 text-center type-label-01 text-text-secondary">
    {children}
  </div>
);

/** Named shares of a row, or as many equal columns as fit. It follows its own width. */
export const Grid = meta.story({
  name: "Layout Grid",
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex flex-col gap-8">
      <LayoutGrid>
        {(["quarter", "quarter", "quarter", "quarter"] as const).map((span, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: four equal parts that never move
          <GridItem key={i} span={span}>
            <Block>Quarter</Block>
          </GridItem>
        ))}
        <GridItem span="two-thirds">
          <Block>Two Thirds</Block>
        </GridItem>
        <GridItem span="third">
          <Block>Third</Block>
        </GridItem>
        <GridItem span="half">
          <Block>Half</Block>
        </GridItem>
        <GridItem span="half">
          <Block>Half</Block>
        </GridItem>
        <GridItem>
          <Block>Full</Block>
        </GridItem>
      </LayoutGrid>
      <LayoutGrid min="11rem">
        {invoices.slice(0, 7).map((each) => (
          <Block key={each.id}>{each.customer}</Block>
        ))}
      </LayoutGrid>
    </div>
  ),
});

/** In the middle of a page there are about 42rem. Four small parts still stand in one row. */
export const GridInLessRoom = meta.story({
  name: "Layout Grid, Four in a Row",
  parameters: { layout: "padded" },
  render: () => (
    <div className="w-[43rem]">
      <LayoutGrid>
        {["Open", "Late", "Sent", "Returned"].map((name) => (
          <GridItem key={name} span="quarter" data-testid="quarter">
            <Block>{name}</Block>
          </GridItem>
        ))}
        <GridItem span="two-thirds" data-testid="row">
          <Block>Two Thirds</Block>
        </GridItem>
        <GridItem span="third" data-testid="row">
          <Block>Third</Block>
        </GridItem>
      </LayoutGrid>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const row of ["quarter", "row"]) {
      const boxes = canvas.getAllByTestId(row).map((each) => each.getBoundingClientRect());
      await expect(new Set(boxes.map((box) => Math.round(box.top))).size).toBe(1);
      await expect(new Set(boxes.map((box) => Math.round(box.bottom))).size).toBe(1);
    }
  },
});

/** A line between two things, with a word when the choice needs one. */
export const Dividers = meta.story({
  name: "Divider",
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex max-w-sm flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Button fullWidth>Sign In with Email</Button>
        <Divider>or</Divider>
        <Button variant="secondary" fullWidth>
          Use a Security Key
        </Button>
      </div>
      <Divider />
      <Divider align="start">Yesterday</Divider>
      <div className="flex h-5 items-center gap-3 type-body-compact-01">
        <span>Finance</span>
        <Divider orientation="vertical" />
        <span>New York</span>
        <Divider orientation="vertical" />
        <span>86 people</span>
      </div>
      <Divider strong />
    </div>
  ),
});

/** Slim bars that look the same on every computer, and soft edges where more is hidden. */
export const Scrolling = meta.story({
  name: "Scroll Area",
  parameters: { layout: "padded" },
  render: () => (
    <div className="flex max-w-md flex-col gap-6">
      <ScrollArea
        label="Invoices"
        maxHeight={240}
        scrollbar="always"
        className="rounded-container border border-border-subtle-01"
      >
        <Rows list={invoices} onOpen={() => {}} />
      </ScrollArea>
      <ScrollArea label="Customers" direction="horizontal" scrollbar="always">
        <div className="flex w-max gap-3 pb-3">
          {invoices.slice(0, 8).map((each) => (
            <div key={each.id} className="w-40">
              <Block>{each.customer}</Block>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  ),
});
