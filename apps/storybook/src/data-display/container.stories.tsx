import { Bank } from "@phosphor-icons/react";
import {
  Button,
  Container,
  ContainerSection,
  FormattedValue,
  Icon,
  KeyValueList,
  Link,
  RelativeTime,
} from "@vera-ui/react";
import { useState } from "react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { ago } from "./data";

const meta = preview.meta({
  title: "Data Display/Container",
  component: Container,
  parameters: { layout: "padded" },
  args: {
    title: "Pay Details",
    description: "Used for the next payroll run.",
    icon: <Icon icon={Bank} />,
    actions: (
      <Button size="sm" variant="ghost">
        Edit
      </Button>
    ),
    footer: (
      <span>
        Changed <RelativeTime date={ago(3)} /> by Diana Foster
      </span>
    ),
    children: (
      <KeyValueList
        columns={3}
        items={[
          { label: "Pay Type", value: "Monthly" },
          {
            label: "Base Pay",
            value: <FormattedValue value={1850} type="currency" />,
          },
          { label: "Filing Status", value: null },
        ]}
      />
    ),
  },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-2xl">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({});

export const Sections = meta.story({
  args: {
    title: "Vehicle",
    description: undefined,
    icon: undefined,
    footer: undefined,
    children: (
      <>
        <ContainerSection title="Registration">
          <KeyValueList
            columns={2}
            items={[
              { label: "License Plate", value: "PEN-9670", copy: "PEN-9670" },
              { label: "First Registered", value: "March 14, 2022" },
            ]}
          />
        </ContainerSection>
        <ContainerSection title="Service">
          <KeyValueList
            columns={2}
            items={[
              { label: "Last Service", value: "November 2, 2026" },
              { label: "Next Service", value: "February 1, 2027" },
            ]}
          />
        </ContainerSection>
      </>
    ),
  },
});

export const FoldsAway = meta.story({
  args: { collapsible: true, defaultOpen: false, title: "Notes for the Auditor" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /Notes for the Auditor/ });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "true");
  },
});

function Failing() {
  const [state, setState] = useState<"error" | "loading" | "ready">("error");
  return (
    <Container
      title="Leave Balance"
      state={state}
      onRetry={() => {
        setState("loading");
        setTimeout(() => setState("ready"), 900);
      }}
    >
      <p className="type-body-01">9 of 14 days left this year.</p>
    </Container>
  );
}
/** Only the part that failed says so. The rest of the page keeps working. */
export const LoadingEmptyAndError = meta.story({
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <Container title="Pay Stubs" state="loading" />
      <Container title="Warnings" state="empty" empty="No warnings on record." />
      <Failing />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Try Again/ }));
    await expect(await canvas.findByText(/9 of 14/, {}, { timeout: 3000 })).toBeVisible();
  },
});

/** A Container inside a Container loses its border, so there is never a box in a box. */
export const NeverABoxInABox = meta.story({
  args: {
    description: undefined,
    footer: undefined,
    children: (
      <Container title="Allowances">
        <KeyValueList
          columns={2}
          items={[
            {
              label: "Transport",
              value: <FormattedValue value={120} type="currency" />,
            },
            { label: "Phone", value: <Link href="#phone">Company Plan</Link> },
          ]}
        />
      </Container>
    ),
  },
});
