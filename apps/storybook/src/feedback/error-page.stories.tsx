import { Button, ErrorPage } from "@vera-ui/react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { VeraMark } from "../navigation/data";

const meta = preview.meta({
  title: "Feedback/Error Page",
  component: ErrorPage,
  parameters: { layout: "fullscreen" },
  args: { kind: "not-found" },
});

const h1 = () => screen.getByRole("heading", { level: 1 });

/** The address was wrong. The menu of the app stays around it. */
export const NotFound = meta.story({
  args: { actions: <Button variant="secondary">Search</Button> },
  play: async () => {
    await expect(h1()).toHaveTextContent("We Can't Find That Page");
    await expect(screen.getByRole("link", { name: "Go to Home" })).toHaveAttribute("href", "/");
  },
});

/** The page is there, but not for them. One press asks the person who decides. */
export const NoAccess = meta.story({
  args: {
    kind: "no-access",
    title: "You Can't Open Payroll Yet",
    headingLevel: 2,
    children: "It shows what people earn. Roger Bennett decides who can see it.",
    onAskForAccess: fn(async () => {}),
  },
  play: async ({ args }) => {
    await userEvent.click(screen.getByRole("button", { name: "Ask for Access" }));
    const title = await screen.findByRole("heading", {
      level: 2,
      name: "We Passed Your Question On",
    });
    await expect(title).toHaveFocus();
    await expect(args.onAskForAccess).toHaveBeenCalledOnce();
    await expect(screen.queryByRole("button", { name: "Ask for Access" })).toBeNull();
  },
});

/** Trying again comes first, and the number is ready for support. */
export const SomethingBroke = meta.story({
  name: "Something broke",
  args: { kind: "error", onRetry: fn(async () => {}), reference: "VW-7F3A-0612" },
  play: async ({ args }) => {
    await expect(screen.getByRole("button", { name: "Copy VW-7F3A-0612" })).toBeVisible();
    const again = screen.getByRole("button", { name: "Try Again" });
    await userEvent.click(again);
    await expect(args.onRetry).toHaveBeenCalledOnce();
    await waitFor(() => expect(again).not.toHaveAttribute("aria-busy"));
  },
});

/** Without the app around it. The clock says how long it still takes. */
export const Maintenance = meta.story({
  args: {
    kind: "maintenance",
    brand: (
      <>
        <VeraMark />
        Vera Works
      </>
    ),
    from: new Date(Date.now() - 70 * 60_000),
    until: new Date(Date.now() + 50 * 60_000),
  },
  play: async () => {
    await expect(screen.getByRole("main")).toBeVisible();
    await expect(screen.getByText("Ready Again")).toBeVisible();
    await expect(screen.queryByRole("link", { name: "Go to Home" })).toBeNull();
  },
});
