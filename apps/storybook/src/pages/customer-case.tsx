import {
  ArrowUUpLeft,
  CheckCircle,
  EnvelopeSimple,
  LockSimple,
  Phone,
  Plus,
  TextAlignLeft,
} from "@phosphor-icons/react";
import {
  fillTemplate,
  MessageBox,
  type MessageBoxHandle,
  type RichMessage,
  type RichText,
  RichTextView,
} from "@vera-ui/editor";
import { PhoneInput, PhoneNumber } from "@vera-ui/phone";
import {
  Avatar,
  announce,
  Button,
  Card,
  Dialog,
  DialogContent,
  EmptyState,
  Field,
  Icon,
  KeyValueList,
  LiveValue,
  Lozenge,
  type LozengeProps,
  Page,
  PageHeader,
  Person,
  RelativeTime,
  SegmentedControl,
  Select,
  TextInput,
} from "@vera-ui/react";
import { cn } from "@vera-ui/react/kit";
import { AnimatedScene } from "@vera-ui/rive/scenes";
import { type ReactElement, useRef, useState } from "react";
import { ago } from "../data-display/data";
import { people } from "../layout/data";
import { wait } from "../layout/wait";
import { at, details, doc, marked, p, sources } from "../rich-text/data";

type Channel = "email" | "phone" | "note";
interface Entry {
  id: string;
  author: { name: string; image?: string };
  /** Written by the customer, not by our team. */
  theirs?: boolean;
  channel: Channel;
  date: Date;
  text: RichText;
  /** It was just written, so it comes in with a little motion. */
  fresh?: boolean;
}

const CUSTOMER = "Isabel Shaw";
const CHANNELS = {
  email: { icon: EnvelopeSimple, label: "Email" },
  phone: { icon: Phone, label: "Phone Call" },
  note: { icon: LockSimple, label: "Internal Note" },
} as const;

const before: Entry[] = [
  {
    id: "1",
    author: { name: CUSTOMER },
    theirs: true,
    channel: "email",
    date: ago(1, 5),
    text: doc(
      p("Hello, I ordered six bookshelves for our library three weeks ago."),
      p(
        "They should have been here last week. The children come back from their vacation soon. Will they arrive in time?",
      ),
    ),
  },
  {
    id: "2",
    author: people.nicole,
    channel: "phone",
    date: ago(1, 2),
    text: doc(p("Called and said that we are looking into it. Mornings before 10 are best.")),
  },
  {
    id: "3",
    author: people.nicole,
    channel: "note",
    date: ago(0, 3),
    text: doc(p(at("marcus"), " are the shelves for ORD-5512 on the truck yet?")),
  },
  {
    id: "4",
    author: { name: "Marcus Oakley" },
    channel: "note",
    date: ago(0, 1, 10),
    text: doc(
      p("Four are. The other two come from Albany on Thursday, so all six can go out next week."),
    ),
  },
];

const blank = (id: string, label: string) => ({ type: "templateField", attrs: { id, label } });
const templates: { id: string; name: string; text: RichText }[] = [
  {
    id: "late",
    name: "A Late Delivery",
    text: doc(
      p("Dear ", blank("name", "Customer Name"), ","),
      p(
        "We are sorry that your order ",
        blank("order", "Order Number"),
        " is late. We had to wait for some of the ",
        blank("items", "Items"),
        ".",
      ),
      p(
        "They reach you on ",
        { ...blank("day", "New Delivery Day"), marks: [{ type: "bold" }] },
        ".",
      ),
      p("Kind regards,"),
      p(blank("agent", "Your Name")),
    ),
  },
  {
    id: "refund",
    name: "Money Back",
    text: doc(
      p("Dear ", blank("name", "Customer Name"), ","),
      p(
        "We have sent ",
        blank("amount", "Amount"),
        " for order ",
        blank("order", "Order Number"),
        " back to your card. It takes ",
        marked("three to five days", "bold"),
        " to arrive.",
      ),
      p("Kind regards,"),
      p(blank("agent", "Your Name")),
    ),
  },
];
/** What the app knows about this case already. */
const known = {
  name: CUSTOMER,
  order: "ORD-5512",
  items: "bookshelves",
  agent: people.nicole.name,
};

type Status = "open" | "waiting" | "closed";
const STATUS: Record<Status, { label: string; tone: LozengeProps["tone"] }> = {
  open: { label: "Needs an Answer", tone: "warning" },
  waiting: { label: "Waiting for the Customer", tone: "info" },
  closed: { label: "Closed", tone: "success" },
};

/** One customer, one problem: who to call, what was said, and the answer. */
export function CustomerCasePage(): ReactElement {
  const [entries, setEntries] = useState(before);
  const [status, setStatus] = useState<Status>("open");
  const [kind, setKind] = useState<"reply" | "note">("reply");
  const [choosing, setChoosing] = useState(false);
  const box = useRef<MessageBoxHandle>(null);
  const note = kind === "note";

  const add = async ({ text }: RichMessage) => {
    await wait(500);
    setEntries((now) => [
      ...now,
      {
        id: `new-${now.length}`,
        author: people.nicole,
        channel: note ? "note" : "email",
        date: new Date(),
        text,
        fresh: true,
      },
    ]);
    if (!note) setStatus("waiting");
    announce(note ? "Note saved." : "Reply sent.");
  };
  const close = (closed: boolean) => {
    setStatus(closed ? "closed" : "open");
    announce(closed ? "Case closed." : "Case opened again.");
  };

  return (
    <Page
      header={
        <PageHeader
          title="Bookshelves Did Not Arrive"
          description="Case 4471"
          status={
            <Lozenge tone={STATUS[status].tone}>
              <LiveValue value={STATUS[status].label} />
            </Lozenge>
          }
          action={
            status === "closed"
              ? {
                  id: "open",
                  label: "Open Again",
                  icon: ArrowUUpLeft,
                  onClick: () => close(false),
                }
              : { id: "close", label: "Close Case", icon: CheckCircle, onClick: () => close(true) }
          }
        />
      }
    >
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="conversation" className="flex min-w-0 flex-col gap-4">
          <h2 id="conversation" className="m-0 type-heading-01 text-text-primary">
            Conversation
          </h2>
          <ol className="m-0 flex list-none flex-col gap-4 p-0">
            {entries.map((entry) => (
              <Message key={entry.id} entry={entry} />
            ))}
          </ol>
          {status === "closed" ? (
            <div className="animate-enter rounded-container border border-border-subtle-01 bg-layer-01 reduced-motion:animate-none">
              <EmptyState
                title="This Case Is Closed"
                size="sm"
                illustration={<AnimatedScene name="all-done" size="sm" />}
              >
                It opens again by itself when {CUSTOMER} writes back.
              </EmptyState>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SegmentedControl
                  aria-label="What You Write"
                  value={kind}
                  onValueChange={(next) => setKind(next as typeof kind)}
                  options={[
                    { value: "reply", label: "Reply" },
                    { value: "note", label: "Internal Note" },
                  ]}
                />
                {!note && (
                  <Button
                    variant="ghost"
                    startIcon={<Icon icon={TextAlignLeft} />}
                    onClick={() => setChoosing(true)}
                  >
                    Use a Template
                  </Button>
                )}
              </div>
              {/* Each kind keeps its own text, so switching never loses a word. */}
              <div className={note ? "hidden" : undefined}>
                <MessageBox
                  ref={box}
                  label={`Reply to ${CUSTOMER}`}
                  placeholder={`Write to ${CUSTOMER}`}
                  submitLabel="Send Reply"
                  files
                  onSend={add}
                />
              </div>
              <div className={note ? undefined : "hidden"}>
                <MessageBox
                  label="Internal Note"
                  placeholder="Only your team can see this. Type @ to ask somebody."
                  submitLabel="Save Note"
                  tone="note"
                  mentions={sources}
                  onSend={add}
                />
              </div>
            </div>
          )}
        </section>
        <aside aria-label="About This Case" className="flex min-w-0 flex-col gap-5">
          <Contact />
          <Card title="Order">
            <KeyValueList
              items={[
                { label: "Order Number", value: "ORD-5512" },
                { label: "Items", value: "6 bookshelves" },
                { label: "Total", value: "$2,148" },
                { label: "Handled By", value: <Person {...people.nicole} size="sm" /> },
              ]}
            />
          </Card>
        </aside>
      </div>
      <TemplateDialog
        open={choosing}
        onOpenChange={setChoosing}
        onUse={(text) => box.current?.insert(text)}
      />
    </Page>
  );
}

function Message({ entry }: { entry: Entry }): ReactElement {
  const { author, theirs, channel, date, text, fresh } = entry;
  const { icon, label } = CHANNELS[channel];
  return (
    <li className={cn("flex gap-3", fresh && "animate-rise reduced-motion:animate-none")}>
      <Avatar {...author} size="md" decorative />
      <article
        aria-label={`${label} from ${author.name}`}
        className={cn(
          "min-w-0 flex-1 rounded-container border px-4 py-3",
          channel === "note"
            ? "border-support-warning-border bg-support-warning-bg-subtle"
            : theirs
              ? "border-border-strong-01 bg-layer-01"
              : "border-border-subtle-01 bg-layer-01",
        )}
      >
        <header className="mb-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
          <span className="type-heading-compact-01 text-text-primary">{author.name}</span>
          <span className="inline-flex items-center gap-1 type-helper-01 text-text-secondary">
            <Icon icon={icon} size={14} /> {label}
          </span>
          <RelativeTime date={date} className="ms-auto type-helper-01 text-text-secondary" />
        </header>
        <RichTextView value={text} size="sm" mentionDetails={details} />
      </article>
    </li>
  );
}

/** How to reach the customer, with a new number checked while people type it. */
function Contact(): ReactElement {
  const [numbers, setNumbers] = useState([
    { label: "Mobile", value: "+12125550123" },
    { label: "Library", value: "+13125550123;ext=14" },
  ]);
  const [adding, setAdding] = useState(false);
  const [fresh, setFresh] = useState("");
  const [wrong, setWrong] = useState(false);
  return (
    <Card title={CUSTOMER} description="Lake Road Primary School">
      <div className="flex flex-col gap-3">
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {numbers.map(({ label, value }) => (
            <li key={value} className="animate-enter reduced-motion:animate-none">
              <PhoneNumber value={value} label={label} home="US" />
            </li>
          ))}
        </ul>
        {adding ? (
          <form
            className="flex animate-enter flex-col gap-3 reduced-motion:animate-none"
            onSubmit={(event) => {
              event.preventDefault();
              if (!fresh) {
                setWrong(true);
                return;
              }
              setNumbers((now) => [...now, { label: "Other", value: fresh }]);
              setAdding(false);
              setFresh("");
              announce("Number added.");
            }}
          >
            <Field
              label="New Number"
              error={wrong ? "Enter a number that is complete." : undefined}
            >
              <PhoneInput
                defaultCountry="US"
                autoFocus
                onValueChange={(value) => {
                  setFresh(value);
                  setWrong(false);
                }}
              />
            </Field>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Number</Button>
            </div>
          </form>
        ) : (
          <Button
            variant="ghost"
            className="-ms-2 self-start"
            startIcon={<Icon icon={Plus} />}
            onClick={() => setAdding(true)}
          >
            Add a Number
          </Button>
        )}
      </div>
    </Card>
  );
}

function TemplateDialog({
  open,
  onOpenChange,
  onUse,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUse: (text: RichText) => void;
}): ReactElement {
  const [id, setId] = useState("late");
  const [typed, setTyped] = useState<Record<string, string>>({});
  const template = templates.find((each) => each.id === id) ?? templates[0];
  const values = { ...known, ...typed };
  const text = template?.text ?? doc();
  // What the app does not know, people fill in here, before the text goes into the reply.
  const asked = fillTemplate(text, known).missing;
  const { text: filled, missing } = fillTemplate(text, values);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Use a Template"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              disabled={missing.length > 0}
              onClick={() => {
                onOpenChange(false);
                // After the dialog has given the cursor back.
                setTimeout(() => onUse(filled), 250);
              }}
            >
              Use This Text
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Template">
              <Select
                items={templates.map(({ id: value, name: label }) => ({ value, label }))}
                value={id}
                onValueChange={(next) => setId(String(next))}
              />
            </Field>
            {asked.map(({ id: field, label }) => (
              <Field key={field} label={label} required>
                <TextInput
                  value={typed[field] ?? ""}
                  onValueChange={(next) => setTyped((now) => ({ ...now, [field]: next }))}
                />
              </Field>
            ))}
          </div>
          <section
            aria-label="Preview"
            className="rounded-container border border-border-subtle-01 bg-layer-sunken px-4 py-3"
          >
            <RichTextView value={text} values={values} size="sm" />
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
