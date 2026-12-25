import { Bank, Bell, IdentificationCard } from "@phosphor-icons/react";
import { Accordion, AccordionItem, KeyValueList } from "@vera-ui/react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Data Display/Accordion",
  component: Accordion,
  parameters: { layout: "padded" },
  args: { children: null },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-2xl">
        <Story />
      </div>
    ),
  ],
});

/** Closed sections still say what is set inside. */
export const Default = meta.story({
  args: {
    variant: "boxed",
    defaultValue: ["pay"],
    children: (
      <>
        <AccordionItem value="pay" title="Payment" summary="Monthly, bank transfer" icon={Bank}>
          <KeyValueList
            columns={2}
            items={[
              { label: "Pay Day", value: "25th of each month" },
              { label: "Method", value: "Bank transfer" },
            ]}
          />
        </AccordionItem>
        <AccordionItem value="alerts" title="Alerts" summary="Email only" icon={Bell}>
          We email the pay stub on the morning of pay day.
        </AccordionItem>
        <AccordionItem value="tax" title="Tax Details" icon={IdentificationCard} error="1 Problem">
          Add a tax number so the right amount is taken.
        </AccordionItem>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const alerts = canvas.getByRole("button", { name: /Alerts/ });
    await userEvent.click(alerts);
    await expect(alerts).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("1 Problem")).toBeVisible();
  },
});

export const Questions = meta.story({
  name: "Plain, One at a Time",
  args: {
    multiple: false,
    children: (
      <>
        <AccordionItem value="1" title="When do exam results come out?">
          Two weeks after the last exam, at 10:00 AM.
        </AccordionItem>
        <AccordionItem value="2" title="Can I sit an exam again?">
          Yes, once in the same year. Ask your faculty office before the closing date.
        </AccordionItem>
        <AccordionItem value="3" title="Who can see my marks?">
          You, your instructor and the faculty office.
        </AccordionItem>
      </>
    ),
  },
});
