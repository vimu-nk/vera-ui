import { Check, PaperPlaneTilt, Pause } from "@phosphor-icons/react";
import {
  Button,
  Container,
  cn,
  FormattedValue,
  Icon,
  KeyFigure,
  KeyValueList,
  Link,
  Meter,
  Person,
  Sparkline,
  ToggleButton,
  Trend,
  useToast,
  WorkQueue,
} from "@vera-ui/react";
import { createContext, type ReactElement, type ReactNode, useContext, useState } from "react";
import { pages } from "@/lib/pages";

interface PayStub {
  id: string;
  name: string;
  role: string;
  basic: number;
  extra: number;
  taken: number;
  why: string;
  title: string;
  history: number[];
}

/** Against the month before, or nothing for a first pay stub. */
const changeOf = ({ history }: PayStub) => {
  const [before = 0, now = 0] = history.slice(-2);
  return before ? now / before - 1 : null;
};
const net = ({ basic, extra, taken }: PayStub) => basic + extra - taken;

const PAY_STUBS: PayStub[] = [
  {
    id: "4821",
    name: "Nicole Parker",
    role: "Warehouse, Night Shift",
    basic: 1_420,
    extra: 384,
    taken: 142,
    title: "32 Hours of Overtime",
    why: "All of them in the week before the holidays. Arthur Reed signed them off.",
    history: [128, 131, 127, 134, 129, 166],
  },
  {
    id: "3307",
    name: "Kevin Shaw",
    role: "Driver, Albany Depot",
    basic: 1_180,
    extra: 65,
    taken: 313,
    title: "A Loan Repayment",
    why: "The first of six repayments of $195 for a salary advance.",
    history: [112, 111, 114, 112, 113, 93],
  },
  {
    id: "5140",
    name: "Grace Oakley",
    role: "Teacher, Training School",
    basic: 965,
    extra: 0,
    taken: 96.5,
    title: "The First Pay Stub",
    why: "Grace started on December 9, so this is 17 working days of pay.",
    history: [0, 0, 0, 0, 0, 87],
  },
  {
    id: "2096",
    name: "Tom Beckett",
    role: "Workshop Lead",
    basic: 2_040,
    extra: 250,
    taken: 229,
    title: "A Safety Bonus",
    why: "$250 for a year without an accident in the workshop.",
    history: [181, 183, 181, 182, 181, 206],
  },
];

/** The 208 pay stubs that need no look. */
const READY = { count: 208, amount: 268_143.5 };

const Tags = createContext(false);

/** With "Show the Parts" on, draws a line around a part and says its name. */
function Part({
  name,
  page,
  place,
  className,
  children,
}: {
  name: string;
  page?: string;
  /** Where the name goes, if text above the part would be covered. */
  place?: string;
  className?: string;
  children: ReactNode;
}): ReactElement {
  const on = useContext(Tags);
  const linked = page && pages.some(({ url }) => url === page);
  return (
    <div
      className={cn(
        "relative min-w-0 rounded-control outline-offset-4 outline-dashed transition-[outline-color] duration-moderate-01",
        on ? "outline-1 outline-border-interactive" : "outline-1 outline-transparent",
        className,
      )}
    >
      {children}
      {on && (
        <span
          className={cn(
            "absolute -top-6 -right-1 z-(--vera-z-raised) flex h-5 whitespace-nowrap animate-enter items-center rounded-tag bg-background-inverse px-1.5 type-label-01 text-text-inverse reduced-motion:animate-none",
            place,
          )}
        >
          {linked ? (
            <Link href={page} className="text-inherit hover:text-inherit">
              {name}
            </Link>
          ) : (
            name
          )}
        </span>
      )}
    </div>
  );
}

/** A payroll check people can really go through, on the home page and in Get Started. */
export function HomeScreen({ controls }: { controls?: ReactNode }): ReactElement {
  const toast = useToast();
  const [tags, setTags] = useState(false);
  const [round, setRound] = useState(0);
  const [approved, setApproved] = useState<PayStub[]>([]);
  const [held, setHeld] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const amount = READY.amount + approved.reduce((sum, payStub) => sum + net(payStub), 0);
  const count = READY.count + approved.length;
  const total = READY.count + PAY_STUBS.length;

  const again = () => {
    setApproved([]);
    setHeld([]);
    setRound((value) => value + 1);
  };
  const send = async () => {
    setSending(true);
    await new Promise((done) => setTimeout(done, 1600));
    setSending(false);
    toast.success("Payroll Sent to the Bank", {
      description: `${count} people are paid on December 29.`,
    });
    again();
  };

  return (
    <Tags.Provider value={tags}>
      <section
        aria-label="A Working Example: December Payroll"
        className="not-prose overflow-hidden rounded-overlay border border-border-subtle-01"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-border-subtle-01 border-b bg-layer-01 px-4 py-2.5">
          <div className="me-auto type-heading-02 text-text-primary">December Payroll</div>
          {controls}
          <ToggleButton size="sm" pressed={tags} onPressedChange={setTags}>
            Show the Parts
          </ToggleButton>
        </div>
        <div className="grid items-start gap-8 bg-background p-4 md:p-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <Part name="Work Queue">
            <WorkQueue
              key={round}
              label="Pay stubs to Check"
              items={PAY_STUBS}
              itemId={({ id }) => id}
              itemTitle={({ title }) => title}
              actions={[
                {
                  id: "approve",
                  label: "Approve",
                  done: "Approved",
                  kind: "main",
                  icon: Check,
                  shortcut: "a",
                  onRun: (payStub) => setApproved((all) => [...all, payStub]),
                },
                {
                  id: "hold",
                  label: "Hold Back",
                  done: "Held Back",
                  icon: Pause,
                  shortcut: "h",
                  onRun: ({ id }) => setHeld((all) => [...all, id]),
                },
              ]}
              onUndo={({ id }) => {
                setApproved((all) => all.filter((payStub) => payStub.id !== id));
                setHeld((all) => all.filter((each) => each !== id));
              }}
              finished={
                <>
                  <Button
                    loading={sending}
                    onClick={send}
                    startIcon={<Icon icon={PaperPlaneTilt} />}
                  >
                    {sending ? "Sending" : "Send to the Bank"}
                  </Button>
                  <Button variant="ghost" onClick={again}>
                    Start Again
                  </Button>
                </>
              }
            >
              {(payStub) => (
                <>
                  <div className="flex flex-wrap items-center gap-3">
                    <Part
                      name="Person"
                      place="-top-1 right-auto left-full ms-2"
                      className="me-auto"
                    >
                      <Person name={payStub.name} description={payStub.role} />
                    </Part>
                    <Part
                      name="Trend"
                      place="max-md:-top-1 max-md:right-auto max-md:left-full max-md:ms-2"
                    >
                      <Trend change={changeOf(payStub)} comparison="on November" />
                    </Part>
                  </div>
                  <p className="type-body-01 text-text-primary">{payStub.why}</p>
                  <div className="grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_11rem]">
                    <Part
                      name="Key-Value List"
                      place="md:-top-1 md:right-auto md:left-full md:ms-2"
                    >
                      <KeyValueList
                        layout="beside"
                        items={[
                          {
                            label: "Base Pay",
                            value: <FormattedValue type="currency" value={payStub.basic} />,
                          },
                          {
                            label: "Extra",
                            value: <FormattedValue type="currency" value={payStub.extra} />,
                          },
                          {
                            label: "Taken Off",
                            value: <FormattedValue type="currency" value={-payStub.taken} />,
                          },
                          {
                            label: "Net Pay",
                            value: (
                              <strong className="font-semibold">
                                <FormattedValue type="currency" value={net(payStub)} />
                              </strong>
                            ),
                          },
                        ]}
                      />
                    </Part>
                    <Part name="Sparkline">
                      <Sparkline
                        label="Net Pay, Last Six Months"
                        values={payStub.history}
                        shape="bars"
                      />
                      <div className="mt-1 type-helper-01 text-text-secondary">
                        Net pay since July
                      </div>
                    </Part>
                  </div>
                </>
              )}
            </WorkQueue>
          </Part>
          <div className="flex min-w-0 flex-col gap-4">
            <Part name="Key Figure">
              <KeyFigure label="Ready to Pay" value={amount} type="currency" decimals={0} live>
                <Meter
                  label="Pay Stubs Checked"
                  value={count}
                  max={total}
                  valueText={`${count} of ${total}`}
                />
              </KeyFigure>
            </Part>
            <Part name="Container">
              <Container>
                <KeyValueList
                  layout="beside"
                  items={[
                    { label: "Pay Day", value: "December 29, 2026" },
                    { label: "Held Back", value: String(held.length) },
                    { label: "Paid From", value: "Commercial Account" },
                  ]}
                />
              </Container>
            </Part>
          </div>
        </div>
      </section>
    </Tags.Provider>
  );
}
