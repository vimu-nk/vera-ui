import {
  ArrowsLeftRight,
  DownloadSimple,
  EnvelopeSimple,
  Trash,
  UserPlus,
} from "@phosphor-icons/react";
import {
  Avatar,
  Button,
  Container,
  confirm,
  Field,
  FormLayout,
  FormRow,
  FormSection,
  Icon,
  ItemList,
  Lozenge,
  Page,
  PageHeader,
  SaveBar,
  SectionMessage,
  SegmentedControl,
  Select,
  Switch,
  TextInput,
} from "@vera-ui/react";
import { type ReactElement, type ReactNode, useState } from "react";
import { people } from "../layout/data";
import { wait } from "../layout/wait";
import type { PageArgs } from "./frame";

/** Holds what was saved next to what is on the screen, and counts the differences. */
function useDraft<T extends Record<string, unknown>>(start: T) {
  const [saved, setSaved] = useState(start);
  const [draft, setDraft] = useState(start);
  const [saving, setSaving] = useState(false);
  const changes = Object.keys(draft).filter((key) => draft[key] !== saved[key]).length;
  return {
    draft,
    set: (more: Partial<T>) => setDraft((now) => ({ ...now, ...more })),
    bar: (
      <SaveBar
        dirty={changes > 0}
        changes={changes}
        saving={saving}
        warnOnLeave={false}
        onDiscard={() => setDraft(saved)}
        onSave={async () => {
          setSaving(true);
          await wait(500);
          setSaved(draft);
          setSaving(false);
        }}
      />
    ),
  };
}

const Head = ({ title, who }: { title: string; who: ReactNode }) => (
  <PageHeader title={title} description={who} />
);
const ONLY_YOU = "Only for you, in every company you work in.";
const EVERYONE = "For everyone at Lansdowne Traders. You can change this because you are an admin.";

export function SettingsPage(args: PageArgs): ReactElement {
  switch (args.rest[0]) {
    case "alerts":
      return <Alerts />;
    case "company":
      return <Company />;
    case "members":
      return <Members />;
    case "risky":
      return <Risky />;
    default:
      return <Profile />;
  }
}

function Profile(): ReactElement {
  const { draft, set, bar } = useDraft({
    name: "Nicole Parker",
    call: "Nicole",
    language: "en",
    zone: "new-york",
    theme: "system",
  });
  return (
    <Page header={<Head title="Profile" who={ONLY_YOU} />} width="form">
      <FormLayout>
        <FormSection title="You" description="What the people you work with see.">
          <div className="flex items-center gap-4">
            <Avatar name={draft.name} image={people.nicole.image} size="2xl" decorative />
            <Button variant="secondary" size="sm">
              Change Photo
            </Button>
          </div>
          <FormRow>
            <Field label="Full Name">
              <TextInput value={draft.name} onValueChange={(name) => set({ name })} />
            </Field>
            <Field label="What to Call You">
              <TextInput value={draft.call} onValueChange={(call) => set({ call })} />
            </Field>
          </FormRow>
        </FormSection>
        <FormSection title="Language and Time">
          <FormRow>
            <Field label="Language">
              <Select
                value={draft.language}
                onValueChange={(language) => set({ language: String(language) })}
                items={[
                  { value: "en", label: "English" },
                  { value: "nl", label: "Nederlands" },
                  { value: "de", label: "Deutsch" },
                ]}
              />
            </Field>
            <Field label="Time Zone">
              <Select
                value={draft.zone}
                onValueChange={(zone) => set({ zone: String(zone) })}
                items={[
                  { value: "new-york", label: "New York" },
                  { value: "chicago", label: "Chicago" },
                  { value: "denver", label: "Denver" },
                ]}
              />
            </Field>
          </FormRow>
        </FormSection>
        <FormSection title="Look">
          <SegmentedControl
            aria-label="Look"
            value={draft.theme}
            onValueChange={(theme) => set({ theme })}
            className="self-start"
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
              { value: "system", label: "Same as Device" },
            ]}
          />
        </FormSection>
      </FormLayout>
      {bar}
    </Page>
  );
}

const ALERTS = [
  {
    id: "approve",
    title: "Something Waits for You",
    note: "Orders, leave and invoices to approve",
  },
  { id: "mention", title: "Someone Mentions You", note: "In a comment or a note" },
  { id: "late", title: "A Customer Pays Late", note: "Once a day, never on a Sunday" },
  { id: "voyage", title: "A Voyage Changes", note: "New arrival times and skipped ports" },
];

function Alerts(): ReactElement {
  const [on, setOn] = useState<Record<string, boolean>>({
    "approve-app": true,
    "approve-email": true,
    "mention-app": true,
    "late-app": true,
    "late-email": true,
  });
  return (
    <Page header={<Head title="Notifications" who={ONLY_YOU} />} width="form">
      <Container
        title="What We Tell You About"
        description="Changes are saved right away."
        padding="none"
      >
        <table className="w-full border-collapse text-start">
          <thead>
            <tr className="border-border-subtle-01 border-b">
              <th scope="col" className="px-4 py-2 text-start type-label-01 text-text-secondary">
                When
              </th>
              {["In the App", "By Email"].map((way) => (
                <th
                  key={way}
                  scope="col"
                  className="w-24 px-2 py-2 text-center type-label-01 text-text-secondary"
                >
                  {way}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ALERTS.map(({ id, title, note }) => (
              <tr key={id} className="border-border-subtle-01 border-b last:border-b-0">
                <th scope="row" className="px-4 py-3 text-start font-normal">
                  <span className="block type-heading-compact-01 text-text-primary">{title}</span>
                  <span className="block type-helper-01 text-text-secondary">{note}</span>
                </th>
                {["app", "email"].map((way) => (
                  <td key={way} className="px-2 py-3">
                    <span className="flex justify-center">
                      <Switch
                        aria-label={`${title}, ${way === "app" ? "In the App" : "By Email"}`}
                        checked={on[`${id}-${way}`] ?? false}
                        onCheckedChange={(next) =>
                          setOn((now) => ({ ...now, [`${id}-${way}`]: next }))
                        }
                      />
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Container>
    </Page>
  );
}

function Company(): ReactElement {
  const { draft, set, bar } = useDraft({
    name: "Lansdowne Traders",
    tax: "134 552 871",
    currency: "USD",
    year: "april",
    twoSteps: true,
  });
  return (
    <Page header={<Head title="Company" who={EVERYONE} />} width="form">
      <FormLayout>
        <FormSection title="Details" description="Printed on every invoice you send.">
          <FormRow>
            <Field label="Company Name">
              <TextInput value={draft.name} onValueChange={(name) => set({ name })} />
            </Field>
            <Field label="Tax Number">
              <TextInput value={draft.tax} onValueChange={(tax) => set({ tax })} />
            </Field>
          </FormRow>
        </FormSection>
        <FormSection title="Money">
          <FormRow>
            <Field label="Main Currency">
              <Select
                value={draft.currency}
                onValueChange={(currency) => set({ currency: String(currency) })}
                items={[
                  { value: "USD", label: "US Dollar" },
                  { value: "EUR", label: "Euro" },
                  { value: "GBP", label: "Pound Sterling" },
                ]}
              />
            </Field>
            <Field label="Fiscal Year Starts In">
              <Select
                value={draft.year}
                onValueChange={(year) => set({ year: String(year) })}
                items={[
                  { value: "january", label: "January" },
                  { value: "april", label: "April" },
                ]}
              />
            </Field>
          </FormRow>
        </FormSection>
        <FormSection title="Signing In">
          <Switch
            label="Ask Everyone for a Code"
            description="People enter a code from their phone after their password."
            checked={draft.twoSteps}
            onCheckedChange={(twoSteps) => set({ twoSteps })}
          />
        </FormSection>
      </FormLayout>
      {bar}
    </Page>
  );
}

function Members(): ReactElement {
  const [roles, setRoles] = useState<Record<string, string>>({
    nicole: "admin",
    roger: "manager",
    diana: "member",
  });
  const list = [
    { id: "nicole", ...people.nicole, note: "nicole@example.com" },
    { id: "roger", ...people.roger, note: "roger@example.com" },
    { id: "diana", ...people.diana, note: "diana@example.com" },
  ];
  return (
    <Page
      width="form"
      header={
        <PageHeader
          title="Members"
          description={EVERYONE}
          action={{ id: "invite", label: "Invite People", icon: UserPlus }}
        />
      }
    >
      <Container title="People" count={list.length} padding="none">
        <ItemList
          label="People"
          items={list.map(({ id, name, image, note }) => ({
            id,
            title: name,
            description: note,
            start: <Avatar name={name} image={image} decorative />,
            end:
              id === "nicole" ? (
                <Lozenge>You, Admin</Lozenge>
              ) : (
                <Select
                  aria-label={`Role of ${name}`}
                  size="sm"
                  className="w-32"
                  value={roles[id] ?? null}
                  onValueChange={(role) => setRoles((now) => ({ ...now, [id]: String(role) }))}
                  items={[
                    { value: "admin", label: "Admin" },
                    { value: "manager", label: "Manager" },
                    { value: "member", label: "Member" },
                  ]}
                />
              ),
          }))}
        />
      </Container>
      <Container title="Not Joined Yet" count={1} padding="none">
        <ItemList
          label="Not Joined Yet"
          items={[
            {
              id: "kevin",
              title: "kevin@example.com",
              description: "Invited 6 days ago by Roger Bennett",
              icon: EnvelopeSimple,
              end: (
                <Button variant="secondary" size="sm">
                  Send Again
                </Button>
              ),
            },
          ]}
        />
      </Container>
    </Page>
  );
}

/** Kept on a page of its own, so nobody lands on it while they change a phone number. */
function Risky(): ReactElement {
  const [closed, setClosed] = useState(false);
  const actions = [
    {
      title: "Download Everything",
      note: "Invoices, people and files in one archive. Do this before you close the company.",
      control: (
        <Button variant="secondary" startIcon={<Icon icon={DownloadSimple} />}>
          Download
        </Button>
      ),
    },
    {
      title: "Give the Company to Someone Else",
      note: "They become the owner, and you stay on as an admin.",
      control: (
        <Button
          variant="secondary"
          startIcon={<Icon icon={ArrowsLeftRight} />}
          onClick={() =>
            confirm({
              title: "Give Lansdowne Traders to Roger Bennett?",
              description: "Only Roger can give it back to you.",
              actionLabel: "Give the Company",
              tone: "warning",
            })
          }
        >
          Change Owner
        </Button>
      ),
    },
    {
      title: "Close This Company",
      note: "Everyone loses access today. After 30 days everything is deleted for good.",
      control: (
        <Button
          variant="danger"
          disabled={closed}
          startIcon={<Icon icon={Trash} />}
          onClick={async () => {
            const sure = await confirm({
              title: "Close Lansdowne Traders?",
              description: "86 people lose access today. After 30 days nobody can bring it back.",
              actionLabel: "Close Company",
              tone: "danger",
              confirmText: "Lansdowne Traders",
            });
            if (sure) setClosed(true);
          }}
        >
          Close Company
        </Button>
      ),
    },
  ];
  return (
    <Page header={<Head title="Risky Actions" who={EVERYONE} />} width="form">
      {closed && (
        <SectionMessage
          tone="danger"
          live
          title="Lansdowne Traders Closes Tonight"
          actions={
            <Button size="sm" variant="secondary" onClick={() => setClosed(false)}>
              Keep It Open
            </Button>
          }
        >
          You can bring it back for 30 days.
        </SectionMessage>
      )}
      <Container padding="none">
        <ul className="m-0 flex list-none flex-col p-0">
          {actions.map(({ title, note, control }) => (
            <li
              key={title}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 border-border-subtle-01 border-b p-4 last:border-b-0"
            >
              <div className="min-w-56 flex-1">
                <h2 className="m-0 type-heading-compact-01 text-text-primary">{title}</h2>
                <p className="m-0 type-body-compact-01 text-text-secondary">{note}</p>
              </div>
              {control}
            </li>
          ))}
        </ul>
      </Container>
    </Page>
  );
}
