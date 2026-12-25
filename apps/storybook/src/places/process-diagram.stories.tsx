import { ProcessDiagram, type ProcessLink, type ProcessStep } from "@vera-ui/react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { at, day } from "../planning/data";

const meta = preview.meta({
  title: "Projects, People and Places/Process Diagram",
  component: ProcessDiagram,
  parameters: { layout: "padded" },
});

const purchase: ProcessStep[] = [
  { id: "start", title: "Request Sent", kind: "start" },
  { id: "manager", title: "Manager Approves", note: "The manager of the person who asks." },
  { id: "budget", title: "Over 1,000?", kind: "decision", note: "Dollars, with tax." },
  { id: "finance", title: "Finance Approves" },
  { id: "order", title: "Order Placed" },
  { id: "end", title: "Goods Received", kind: "end" },
];
const purchaseLinks: ProcessLink[] = [
  { from: "start", to: "manager" },
  { from: "manager", to: "budget" },
  { from: "budget", to: "order", label: "No" },
  { from: "budget", to: "finance", label: "Yes" },
  { from: "finance", to: "order" },
  { from: "order", to: "end" },
];

/** The dark line is the way this request took. The solid step is where it waits now. */
export const Overview = meta.story({
  render: () => (
    <ProcessDiagram
      label="Purchase Request 2041"
      steps={purchase}
      links={purchaseLinks}
      trail={[
        { step: "start", by: "Kevin", at: day(-6) },
        {
          step: "manager",
          by: "Diana",
          at: at(day(-5), 10.5),
          comment: "Needed before the audit.",
        },
        { step: "budget", at: at(day(-5), 10.5) },
      ]}
      current="finance"
      since={day(-5)}
    />
  ),
  play: async ({ canvas }) => {
    const manager = await canvas.findByRole("button", { name: /^Manager Approves, done, Diana/ });
    await userEvent.click(manager);
    const details = await screen.findByRole("dialog", { name: "Manager Approves" });
    await waitFor(() => expect(within(details).getByText(/before the audit/)).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await settled();
  },
});

const hire: ProcessStep[] = [
  { id: "need", title: "Position Opened", kind: "start", lane: "Manager" },
  { id: "advert", title: "Advertise", lane: "People Team" },
  { id: "screen", title: "Read Applications", lane: "People Team" },
  { id: "interview", title: "Interview", lane: "Manager" },
  { id: "fit", title: "Right Person?", kind: "decision", lane: "Manager" },
  { id: "check", title: "Background Check", lane: "People Team" },
  { id: "salary", title: "Agree Salary", lane: "Finance" },
  { id: "offer", title: "Send Offer", lane: "People Team" },
  { id: "joined", title: "Offer Accepted", kind: "end", lane: "Manager" },
];
const hireLinks: ProcessLink[] = [
  { from: "need", to: "advert" },
  { from: "advert", to: "screen" },
  { from: "screen", to: "interview" },
  { from: "interview", to: "fit" },
  { from: "fit", to: "check", label: "Yes" },
  { from: "fit", to: "interview", label: "No" },
  { from: "fit", to: "salary" },
  { from: "check", to: "offer" },
  { from: "salary", to: "offer" },
  { from: "offer", to: "joined" },
];

/** With lanes it shows who does what. Two steps can run at the same time. */
export const Lanes = meta.story({
  render: () => (
    <ProcessDiagram
      label="Hiring a Payroll Officer"
      steps={hire}
      links={hireLinks}
      trail={[
        { step: "need", by: "Theresa", at: day(-40) },
        { step: "advert", by: "Yvette", at: day(-34) },
        { step: "screen", by: "Yvette", at: day(-16) },
        { step: "interview", by: "Theresa", at: day(-6) },
        { step: "fit", by: "Theresa", at: day(-5) },
        { step: "salary", by: "Roger", at: day(-2) },
      ]}
      current="check"
      since={day(-5)}
    />
  ),
});

/** A case that ended early says where and why. What can no longer happen is dashed. */
export const Stopped = meta.story({
  render: () => (
    <ProcessDiagram
      label="Purchase Request 2038"
      steps={purchase}
      links={purchaseLinks}
      trail={[
        { step: "start", by: "Isaac", at: day(-9) },
        { step: "manager", by: "Roger", at: day(-8) },
      ]}
      stopped={{ step: "manager", reason: "Buy it next year, the budget is used up." }}
    />
  ),
});

/** Without a case it explains a procedure. */
export const Procedure = meta.story({
  render: () => <ProcessDiagram label="How We Buy" steps={purchase} links={purchaseLinks} />,
});

/** On a phone the steps stand below each other, and a decision lists its answers. */
export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <ProcessDiagram
        label="Purchase Request 2041"
        steps={purchase}
        links={purchaseLinks}
        trail={[
          { step: "start", by: "Kevin", at: day(-6) },
          { step: "manager", by: "Diana", at: day(-5) },
          { step: "budget", at: day(-5) },
        ]}
        current="finance"
        since={day(-5)}
      />
    </div>
  ),
});
