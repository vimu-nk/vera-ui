import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { drawOn, scribble } from "../signatures/hand";
import { App } from "./app";

const meta = preview.meta({
  title: "Pages/Ready-Made Pages",
  component: App,
  parameters: { layout: "fullscreen" },
  args: { start: "home" },
});

const done = () => settled();
const open = async (name: RegExp | string) =>
  userEvent.click(await screen.findByRole("link", { name }));

// Longer than usual: a whole page draws slowly in WebKit on GitHub.
const visible = (find: () => HTMLElement) =>
  waitFor(() => expect(find()).toBeVisible(), { timeout: 5000 });

/** Any email and password work. */
export const SignIn = meta.story({ args: { start: "sign-in" }, play: done });

/** Type wrong as the password to see this. */
export const WrongPassword = meta.story({
  name: "Sign In, Wrong Password",
  args: { start: "sign-in" },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));
    await visible(() => screen.getByText("Enter your email."));
    await userEvent.type(screen.getByLabelText(/Email/), "nicole@example.com");
    await userEvent.type(screen.getByLabelText(/^Password/), "wrong{Enter}");
    await visible(() => screen.getByText(/4 more times/));
    await done();
  },
});

/** 000000 is wrong, and any other code works. */
export const OneTimeCode = meta.story({
  name: "Sign In, the Code",
  args: { start: "sign-in/code" },
  play: async () => {
    await userEvent.click(screen.getAllByRole("textbox")[0] as HTMLElement);
    await userEvent.keyboard("000000");
    await visible(() => screen.getByText(/That code isn't right/));
    await done();
  },
});

export const ChooseCompany = meta.story({
  name: "Sign In, Choose a Company",
  args: { start: "sign-in/company" },
  play: done,
});

/** Change the period, and every figure rolls to its new value. */
export const Dashboard = meta.story({ play: done });

/** Open an invoice, and it comes beside the list. Mark it as paid, and the word flashes. */
export const ListPage = meta.story({
  args: { start: "invoices" },
  play: async () => {
    await userEvent.click(
      (await screen.findAllByRole("button", { name: /^(Open )?INV-/ }))[0] as HTMLElement,
    );
    await waitFor(() => expect(screen.getByRole("heading", { name: /^INV-/ })).toBeVisible());
    await done();
  },
});

export const RecordPage = meta.story({
  args: { start: "employees/diana" },
  play: async () => {
    await open(/^Comments/);
    await visible(() => screen.getByText(/Should we make it permanent/));
    await open("Overview");
    await done();
  },
});

export const FormPage = meta.story({ args: { start: "orders" }, play: done });

export const FormMistakes = meta.story({
  name: "Form Page, With Mistakes",
  args: { start: "orders" },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Add Item" }));
    await userEvent.click(screen.getByRole("button", { name: "Send Order" }));
    await visible(() => screen.getAllByText("Choose a supplier.")[0] as HTMLElement);
    await visible(() => screen.getAllByText("Enter an item.")[0] as HTMLElement);
    await done();
  },
});

/** What is yours and what is the company's are kept apart, and risky actions have their own page. */
export const Settings = meta.story({
  args: { start: "settings/company" },
  play: async () => {
    await userEvent.click(screen.getByRole("switch", { name: /Ask Everyone/ }));
    await visible(() => screen.getByRole("button", { name: /^Save/ }));
    await done();
  },
});

export const RiskyActions = meta.story({
  name: "Settings, Risky Actions",
  args: { start: "settings/risky" },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Close Company" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    await expect(dialog.getByRole("button", { name: "Close Company" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    await done();
  },
});

export const SearchResults = meta.story({ args: { start: "search" }, play: done });

export const PageNotFound = meta.story({
  name: "Page Not Found",
  args: { start: "nowhere" },
  play: done,
});

export const NoAccess = meta.story({
  name: "No Access",
  args: { start: "payroll" },
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Ask for Access" }));
    await visible(() => screen.getByText("Roger Bennett Has Your Question"));
    await done();
  },
});

export const SomethingWentWrong = meta.story({
  name: "Something Went Wrong",
  args: { start: "reports" },
  play: done,
});

export const PlannedMaintenance = meta.story({
  name: "Planned Maintenance",
  args: { start: "maintenance" },
  play: done,
});

/** Choose a bay on the Stowage tab to look inside it. */
export const VoyagePage = meta.story({
  args: { start: "voyages" },
  play: async () => {
    await open("Stowage");
    await visible(() => screen.getByRole("heading", { name: "Bay 26" }));
    await open("Overview");
    await done();
  },
});

/** Plan a job from the list. The bar below shows what changed, and Publish sends it out. */
export const DispatchDesk = meta.story({
  name: "Dispatch Desk",
  args: { start: "dispatch" },
  play: async () => {
    await userEvent.click(
      await screen.findByRole("button", { name: "Find a Time for Medical Supplies" }),
    );
    const popover = await screen.findByRole("dialog");
    await userEvent.click(
      (await within(popover).findAllByRole("button", { name: /Van|Truck/ }))[0] as HTMLElement,
    );
    await visible(() => screen.getByText("1 change"));
    await done();
  },
});

/** Bays where they are in the hall. Give a waiting vehicle a bay by dragging it there, or press the bay. */
export const WorkshopBays = meta.story({
  name: "Workshop Bays",
  args: { start: "workshop" },
  play: async () => {
    await visible(() => screen.getByRole("heading", { name: "Workshop Bays", level: 1 }));
    await done();
  },
});

/** For a large screen: where everything is, what needs someone, and the numbers of the day. */
export const ControlRoom = meta.story({
  name: "Control Room",
  args: { start: "control" },
  play: async () => {
    await userEvent.click(await screen.findByRole("button", { name: "Tire Pressure Low" }));
    await visible(() => screen.getByRole("region", { name: "UTT-6173" }));
    await done();
  },
});

export const BerthPlanning = meta.story({
  name: "Berth Planning",
  args: { start: "berths" },
  play: async () => {
    await userEvent.click(
      await screen.findByRole("button", { name: "Find a Time for Vera Breeze" }),
    );
    const popover = await screen.findByRole("dialog");
    await userEvent.click(
      (await within(popover).findAllByRole("button", { name: /Berth/ }))[0] as HTMLElement,
    );
    await visible(() => screen.getByRole("button", { name: /^Vera Breeze/ }));
    await done();
  },
});

/** For the loading dock, on a phone: scan the boxes, say what is missing, and sign for the rest. */
export const ReceiveGoods = meta.story({
  name: "Receive Goods",
  args: { start: "receive" },
  play: async () => {
    await visible(() => screen.getByRole("heading", { name: "On This Order" }));
    await waitFor(
      () => expect(screen.getAllByText(/Drill Bits, 10 Pieces, 4 of 4/).length).toBeGreaterThan(0),
      { timeout: 15_000 },
    );
    await done();
  },
});

export const ReceiveGoodsSigned = meta.story({
  name: "Receive Goods, Signed",
  args: { start: "receive" },
  play: async () => {
    await userEvent.click(await screen.findByRole("button", { name: "Finish Counting" }));
    await visible(() => screen.getByRole("heading", { name: "Not Complete" }));
    drawOn(screen.getByRole("img", { name: /empty/ }), scribble);
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(screen.getByRole("button", { name: "Sign and Receive" }));
    await waitFor(
      () => expect(screen.getByRole("article", { name: "Signed by Nicole Parker" })).toBeVisible(),
      { timeout: 3000 },
    );
    await done();
  },
});

/** A late order: call the customer, ask a colleague, and answer from a template. */
export const CustomerCase = meta.story({
  name: "Customer Case",
  args: { start: "case" },
  play: async () => {
    await visible(() => screen.getByRole("heading", { name: "Conversation" }));
    await visible(() => screen.getByRole("textbox", { name: "Reply to Isabel Shaw" }));
    await done();
  },
});

/** The template asks for the one thing it does not know. Then it is an ordinary text to change. */
export const CustomerCaseAnswered = meta.story({
  name: "Customer Case, Answered",
  args: { start: "case" },
  play: async () => {
    await visible(() => screen.getByRole("textbox", { name: "Reply to Isabel Shaw" }));
    await userEvent.click(screen.getByRole("button", { name: "Use a Template" }));
    const dialog = await screen.findByRole("dialog", { name: "Use a Template" });
    await visible(() => within(dialog).getByText(/^Dear/));
    await userEvent.type(within(dialog).getByLabelText(/New Delivery Day/), "Monday, December 28");
    await userEvent.click(within(dialog).getByRole("button", { name: "Use This Text" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Reply to Isabel Shaw" })).toHaveTextContent(
        "They reach you on Monday, December 28.",
      ),
    );
    await userEvent.click(screen.getByRole("button", { name: "Send Reply" }));
    await waitFor(
      () => expect(screen.getAllByText("Waiting for the Customer").length).toBeGreaterThan(0),
      { timeout: 4000 },
    );
    await done();
  },
});

/** Everything is answered, so the case is closed. */
export const CustomerCaseClosed = meta.story({
  name: "Customer Case, Closed",
  args: { start: "case" },
  play: async () => {
    await userEvent.click(await screen.findByRole("button", { name: "Close Case" }));
    await visible(() => screen.getByRole("heading", { name: "This Case Is Closed" }));
    await done();
  },
});
