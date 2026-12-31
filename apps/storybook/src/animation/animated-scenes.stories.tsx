import { Button, Card, EmptyState, ErrorPage } from "@vera-ui/react";
import { AnimatedScene, type SceneName } from "@vera-ui/rive/scenes";
import { useState } from "react";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Animation/Animated Scenes",
  component: AnimatedScene,
  parameters: { layout: "padded" },
  args: { name: "all-done" },
});

const ALL: { name: SceneName; title: string; use: string }[] = [
  { name: "all-done", title: "All Done", use: "The last task is checked off." },
  { name: "nothing-here", title: "Nothing Here", use: "A search or a filter found nothing." },
  { name: "no-connection", title: "No Connection", use: "The internet is gone." },
  { name: "scan", title: "Scan", use: "Before the first scan of the day." },
  { name: "sign", title: "Sign", use: "A document waits for a signature." },
  { name: "upload", title: "Upload", use: "A place to drop files." },
  { name: "no-access", title: "No Access", use: "People may not open this." },
  { name: "went-wrong", title: "Went Wrong", use: "Something broke on your side." },
  { name: "maintenance", title: "Maintenance", use: "Work is going on." },
  { name: "first-one", title: "First One", use: "The first item is still to come." },
  { name: "sent", title: "Sent", use: "A message is on its way." },
  { name: "waiting", title: "Waiting", use: "Somebody has to answer first." },
];

/** They play once. Point at one to see it again. */
export const AllTwelve = meta.story({
  render: function Render() {
    const [run, setRun] = useState(0);
    return (
      <div className="flex max-w-3xl flex-col items-start gap-4">
        <ul key={run} className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALL.map(({ name, title, use }) => (
            <li
              key={name}
              className="flex flex-col items-center gap-3 rounded-container border border-border-subtle-01 bg-layer-01 p-6 text-center"
            >
              <AnimatedScene name={name} />
              <span>
                <span className="block type-heading-compact-01 text-text-primary">{title}</span>
                <span className="block type-helper-01 text-text-secondary">{use}</span>
              </span>
            </li>
          ))}
        </ul>
        <Button variant="secondary" onClick={() => setRun((now) => now + 1)}>
          Play Again
        </Button>
      </div>
    );
  },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Play Again" }));
    await expect(document.querySelectorAll("[data-scene]")).toHaveLength(12);
  },
});

/** In an Empty State the title says it all, so the scene is only decoration. */
export const InAnEmptyState = meta.story({
  render: () => (
    <Card title="Approvals" className="max-w-md">
      <EmptyState
        kind="all-done"
        title="Every Request Is Answered"
        illustration={<AnimatedScene name="all-done" />}
        actions={<Button variant="secondary">See Answered Requests</Button>}
      >
        New vacation requests show up here.
      </EmptyState>
    </Card>
  ),
});

/** On an Error Page it takes the place of the icon. */
export const OnAnErrorPage = meta.story({
  render: () => (
    <ErrorPage kind="no-access" illustration={<AnimatedScene name="no-access" />}>
      Payroll shows what people earn. Roger Bennett decides who can see it.
    </ErrorPage>
  ),
  play: async () => {
    await expect(document.querySelectorAll("[data-scene]")).toHaveLength(1);
    await expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
  },
});

/** On its own it needs words for people who can't see it. */
export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-wrap items-end gap-8">
      <AnimatedScene name="sign" size="sm" label="A contract being signed" />
      <AnimatedScene name="scan" size="md" label="A barcode being scanned" />
      <AnimatedScene name="upload" size="lg" label="A file on its way up" />
    </div>
  ),
  play: async () => {
    await expect(screen.getAllByRole("img")).toHaveLength(3);
  },
});

/** Less motion: the finished picture, right away. */
export const LessMotion = meta.story({
  render: () => (
    <div data-motion="reduced" className="flex flex-wrap gap-8">
      {ALL.map(({ name }) => (
        <AnimatedScene key={name} name={name} size="sm" />
      ))}
    </div>
  ),
  play: async () => {
    await expect(
      document.querySelector("[data-scene]")?.getAnimations({ subtree: true }),
    ).toHaveLength(0);
  },
});
