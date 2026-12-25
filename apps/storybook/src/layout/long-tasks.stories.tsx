import {
  ActionBar,
  Button,
  Checkbox,
  DatePicker,
  Field,
  FormLayout,
  FormRow,
  FormSection,
  FullScreenTask,
  NumberInput,
  Page,
  PageHeader,
  Select,
  TextArea,
  TextInput,
  Wizard,
  type WizardProps,
  type WizardStep,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled, wait } from "./settled";

const meta = preview.meta({
  title: "Layout/Forms and Wizard",
  component: FormLayout,
  parameters: { layout: "fullscreen" },
});

const departments = ["Finance", "Human Resources", "Operations", "Sales"].map((label) => ({
  value: label,
  label,
}));

/**
 * The names of the sections stand beside the fields, and move above them when there is no room.
 * A line marks the section people are in.
 */
export const FormSections = meta.story({
  render: () => (
    <Page
      width="form"
      header={
        <PageHeader
          title="Company Details"
          description="Used on invoices, pay stubs and letters."
        />
      }
      footer={
        <ActionBar>
          <Button variant="secondary">Cancel</Button>
          <Button>Save Changes</Button>
        </ActionBar>
      }
    >
      <FormLayout>
        <FormSection title="Company" description="As it is written on your business registration.">
          <Field label="Company Name" required>
            <TextInput defaultValue="Lansdowne Traders" />
          </Field>
          <FormRow>
            <Field label="Business Number">
              <TextInput defaultValue="08124417" />
            </Field>
            <Field label="Tax ID" optional>
              <TextInput />
            </Field>
          </FormRow>
        </FormSection>
        <FormSection title="Address" description="Letters and deliveries go here.">
          <Field label="Street">
            <TextInput defaultValue="42 Baltimore Road" />
          </Field>
          <FormRow>
            <Field label="City">
              <TextInput defaultValue="New York" />
            </Field>
            <Field label="ZIP Code">
              <TextInput defaultValue="10011" width={8} />
            </Field>
          </FormRow>
        </FormSection>
        <FormSection
          title="Invoices"
          description="New invoices start with these. You can change them on every invoice."
        >
          <Field label="Days to Pay" description="Counted from the date of the invoice.">
            <NumberInput defaultValue={30} width={5} min={0} />
          </Field>
          <Field label="Note at the Bottom" optional>
            <TextArea rows={3} defaultValue="Thank you for your business." />
          </Field>
        </FormSection>
      </FormLayout>
    </Page>
  ),
  play: async () => {
    await userEvent.click(screen.getByLabelText("City"));
    await settled();
    await expect(screen.getByRole("region", { name: "Address" })).toContainElement(
      document.activeElement as HTMLElement,
    );
  },
});

const text = (value: unknown) => (typeof value === "string" ? value : "");

const steps: WizardStep[] = [
  {
    id: "person",
    label: "Person",
    description: "Who is joining, as in their passport or identity card.",
    chosen: (values) => `${text(values.firstName)} ${text(values.lastName)}`,
    content: (
      <>
        <FormRow>
          <Field label="First Name" name="firstName" required>
            <TextInput />
          </Field>
          <Field label="Last Name" name="lastName" required>
            <TextInput />
          </Field>
        </FormRow>
        <Field label="Email" name="email" required>
          <TextInput type="email" />
        </Field>
      </>
    ),
    check: async (values) => {
      await wait(300);
      return values.email === "nicole@lansdowne.example"
        ? { email: "Somebody already uses this email." }
        : null;
    },
    summary: (values) => [
      { label: "Name", value: `${text(values.firstName)} ${text(values.lastName)}` },
      { label: "Email", value: text(values.email) },
    ],
  },
  {
    id: "job",
    label: "Job",
    description: "Where they work, and from when.",
    chosen: (values) => text(values.department),
    content: (
      <>
        <Field label="Department" name="department" required>
          <Select items={departments} placeholder="Choose a Department" />
        </Field>
        <Field label="Job Title" name="jobTitle" required>
          <TextInput />
        </Field>
        <Field label="Start Date" name="startDate" optional>
          <DatePicker />
        </Field>
        <Checkbox name="visa" value="yes" label="Needs a Work Visa" />
      </>
    ),
    summary: (values) => [
      { label: "Department", value: text(values.department) },
      { label: "Job Title", value: text(values.jobTitle) },
      { label: "Work Visa", value: values.visa ? "Needed" : "Not needed" },
    ],
  },
  {
    id: "visa",
    label: "Visa",
    description: "Only for people who need one.",
    applies: (values) => Boolean(values.visa),
    content: (
      <Field label="Passport Number" name="passport" required>
        <TextInput width={12} />
      </Field>
    ),
    summary: (values) => [{ label: "Passport Number", value: text(values.passport) }],
  },
  {
    id: "equipment",
    label: "Equipment",
    description: "What should be on their desk on the first day.",
    optional: true,
    content: (
      <Field label="Equipment" name="equipment" optional>
        <TextArea rows={3} placeholder="Laptop, phone, office chair" />
      </Field>
    ),
    summary: (values) => [{ label: "Equipment", value: text(values.equipment), wide: true }],
  },
];

function NewEmployee(props: Partial<WizardProps>): ReactElement {
  const [added, setAdded] = useState<string | null>(null);
  if (added)
    return (
      <p role="status" className="m-0 type-body-01">
        {added} is on the team.
      </p>
    );
  return (
    <Wizard
      steps={steps}
      label="New Employee Steps"
      finishLabel="Add Employee"
      onFinish={async (values) => {
        await wait();
        setAdded(`${text(values.firstName)} ${text(values.lastName)}`);
      }}
      onSaveDraft={() => wait(300)}
      {...props}
    />
  );
}

/**
 * Each step checks itself. Check Needs a Work Visa and an extra step appears; leave it and nobody
 * sees it. At the end people read everything once, and change what they want.
 */
export const NewEmployeeWizard = meta.story({
  name: "Wizard",
  render: () => (
    <Page width="form" header={<PageHeader title="New Employee" sticky={false} />}>
      <NewEmployee />
    </Page>
  ),
  play: async () => {
    const go = () => userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await go();
    await expect(await screen.findByText("Fix 3 Problems to Continue")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/First Name/), "Diana");
    await userEvent.type(screen.getByLabelText(/Last Name/), "Foster");
    const email = screen.getByLabelText(/Email/);
    await userEvent.type(email, "nicole@lansdowne.example");
    await go();
    // What only the server knows comes back on the field itself.
    await expect(
      (await screen.findAllByText("Somebody already uses this email."))[0],
    ).toBeInTheDocument();
    await userEvent.clear(email);
    await userEvent.type(email, "diana@lansdowne.example");
    await go();
    await screen.findByRole("heading", { name: "Job" });
    await expect(screen.queryByText("Visa")).toBeNull();
    await userEvent.click(screen.getByRole("combobox", { name: /Department/ }));
    await userEvent.click(await screen.findByRole("option", { name: "Finance" }));
    await userEvent.type(screen.getByLabelText(/Job Title/), "Accountant");
    await go();
    await screen.findByRole("heading", { name: "Equipment" });
    await userEvent.click(screen.getByRole("button", { name: "Skip This Step" }));
    await screen.findByRole("heading", { name: "Check Your Answers" });
    await settled();
    await expect(screen.getByText("You skipped this step.")).toBeVisible();
    await expect(screen.getAllByText("Diana Foster").length).toBeGreaterThan(0);
    // A change goes straight back to the review, and nothing typed was lost.
    await userEvent.click(screen.getByRole("button", { name: "Change Job" }));
    await expect(await screen.findByLabelText(/Job Title/)).toHaveValue("Accountant");
    await userEvent.click(screen.getByRole("button", { name: "Back to Review" }));
    await screen.findByRole("heading", { name: "Check Your Answers" });
    await screen.findByText(/Draft saved/);
    await settled();
  },
});

/** With five steps or more, they stand beside the form. */
export const StepsAtTheSide = meta.story({
  render: () => (
    <Page width="form" header={<PageHeader title="New Employee" sticky={false} />}>
      <NewEmployee stepsPosition="side" />
    </Page>
  ),
});

function Booking(): ReactElement {
  const [open, setOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  return (
    <Page width="form" header={<PageHeader title="Employees" sticky={false} />}>
      <div>
        <FullScreenTask
          open={open}
          onOpenChange={setOpen}
          dirty={dirty}
          trigger={<Button>Add Employee</Button>}
          title="New Employee"
          note="Lansdowne Traders"
        >
          <NewEmployee onDirtyChange={setDirty} />
        </FullScreenTask>
      </div>
    </Page>
  );
}

/** One big job covers the page. Closing it asks first when something is not saved. */
export const FullScreen = meta.story({
  name: "Full-Screen Task",
  render: () => <Booking />,
  play: async () => {
    const trigger = screen.getByRole("button", { name: "Add Employee" });
    await userEvent.click(trigger);
    const task = await screen.findByRole("dialog", { name: "New Employee" });
    await settled();
    await userEvent.type(within(task).getByLabelText(/First Name/), "Roger");
    await userEvent.click(within(task).getByRole("button", { name: "Close" }));
    const question = await screen.findByRole("alertdialog");
    await userEvent.click(within(question).getByRole("button", { name: "Discard Changes" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(trigger);
    await screen.findByRole("dialog", { name: "New Employee" });
    await settled();
  },
});
