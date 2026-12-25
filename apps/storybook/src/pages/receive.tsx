import { ArrowUUpLeft, Barcode, CheckCircle, Printer } from "@phosphor-icons/react";
import {
  CodeScanner,
  nothingScanned,
  type ScanCount,
  ScanList,
  type ScanListState,
  useScanList,
} from "@vera-ui/barcodes";
import {
  announce,
  Field,
  Icon,
  Page,
  PageHeader,
  SectionMessage,
  Select,
  Steps,
} from "@vera-ui/react";
import { SignOff, type SignRecord } from "@vera-ui/signature";
import { type ReactElement, useState } from "react";
import { pretendCamera } from "../barcodes/camera";
import { order } from "../barcodes/data";
import { wait, ZONE } from "../planning/data";

/** Counted before the coffee break. */
const started: ScanCount = { counts: { drill: 3, gloves: 5, tape: 2, paper: 20 }, extras: {} };

const boxes = pretendCamera([
  { kind: "ean13", value: "9521234543213", title: "Drill Bits, 10 Pieces", tilt: -6 },
  { kind: "ean13", value: "9521234500018", title: "Work Gloves, Size 9", tilt: 9 },
  { kind: "code128", value: "VW-004822", title: "Pallet Scale", tilt: -10 },
]);

const REASONS = [
  { value: "missing", label: "Not in the Delivery" },
  { value: "damaged", label: "Damaged, Sent Back" },
  { value: "later", label: "Coming Later" },
];
const SAID: Record<string, string> = {
  missing: "not in the delivery",
  damaged: "damaged and sent back",
  later: "coming later",
};

const pieces = (count: number) => `${count} ${count === 1 ? "piece" : "pieces"}`;

/** Scan the boxes, say what is wrong with the rest, and sign for what is here. */
export function ReceivePage(): ReactElement {
  const list = useScanList({ items: order, defaultValue: started });
  const [step, setStep] = useState<"scan" | "sign">("scan");
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [record, setRecord] = useState<SignRecord | null>(null);
  const go = (next: "scan" | "sign") => {
    setStep(next);
    announce(next === "sign" ? "Now check and sign" : "Back to the boxes");
  };
  return (
    <Page
      header={
        <PageHeader
          title="Receive Goods"
          description="Order PO-2281 from Lansdowne Traders, 34 pieces."
          action={
            record
              ? { id: "print", label: "Print", icon: Printer, onClick: () => window.print() }
              : step === "scan"
                ? { id: "finish", label: "Finish Counting", onClick: () => go("sign") }
                : undefined
          }
          actions={
            step === "sign" && !record
              ? [
                  {
                    id: "back",
                    label: "Back to the Boxes",
                    icon: Barcode,
                    onClick: () => go("scan"),
                  },
                ]
              : record
                ? [
                    {
                      id: "again",
                      label: "Start Over",
                      icon: ArrowUUpLeft,
                      onClick: () => {
                        list.setValue(nothingScanned);
                        setRecord(null);
                        setReasons({});
                        go("scan");
                      },
                    },
                  ]
                : []
          }
        />
      }
    >
      <Steps
        aria-label="Receiving Steps"
        current={step}
        complete={record !== null}
        onStepSelect={record ? undefined : (next) => go(next as "scan" | "sign")}
        steps={[
          {
            id: "scan",
            label: "Scan the Boxes",
            description: step === "sign" ? `${list.found} of ${list.expected} pieces` : undefined,
          },
          { id: "sign", label: "Check and Sign", description: record ? "Signed" : undefined },
        ]}
      />
      {step === "scan" ? (
        <div className="grid animate-enter items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] reduced-motion:animate-none">
          <CodeScanner label="Scan the Boxes" onScan={list.scan} source={boxes} />
          <ScanList title="On This Order" list={list} noun={["piece", "pieces"]} />
        </div>
      ) : (
        <Closing
          list={list}
          reasons={reasons}
          onReason={(id, reason) => setReasons((before) => ({ ...before, [id]: reason }))}
          record={record}
          onRecord={setRecord}
        />
      )}
    </Page>
  );
}

/** What is not right, in words, and the signature under the same words. */
function Closing({
  list,
  reasons,
  onReason,
  record,
  onRecord,
}: {
  list: ScanListState;
  reasons: Record<string, string>;
  onReason: (id: string, reason: string) => void;
  record: SignRecord | null;
  onRecord: (record: SignRecord) => void;
}): ReactElement {
  const { missing, found, expected, value } = list;
  const extras = Object.entries(value.extras);
  const statement = [
    `I received ${found} of ${pieces(expected)} of order PO-2281.`,
    ...missing.map(
      ({ item, count }) =>
        `${pieces(count)} of ${item.name}: ${SAID[reasons[item.id] ?? "missing"]}.`,
    ),
    ...extras.map(([code, count]) => `${pieces(count)} with code ${code} went back to the driver.`),
  ].join("\n");
  return (
    <div className="grid animate-enter items-start gap-5 lg:grid-cols-2 reduced-motion:animate-none">
      {missing.length === 0 && extras.length === 0 ? (
        <SectionMessage tone="success" title="Everything Is Here">
          All {pieces(expected)} were counted.
        </SectionMessage>
      ) : (
        <section
          aria-labelledby="open"
          className="rounded-container border border-border-subtle-01 bg-layer-01"
        >
          <h2
            id="open"
            className="m-0 border-b border-border-subtle-01 px-5 py-3.5 type-heading-01"
          >
            Not Complete
          </h2>
          <ul className="m-0 list-none divide-y divide-border-subtle-01 p-0">
            {missing.map(({ item, count }) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3"
              >
                <p className="m-0 min-w-0 type-body-01">
                  <span className="block font-medium text-text-primary">{item.name}</span>
                  <span className="text-text-secondary">{pieces(count)} missing</span>
                </p>
                {record ? (
                  <span className="type-body-01 text-text-secondary">
                    {REASONS.find((each) => each.value === (reasons[item.id] ?? "missing"))?.label}
                  </span>
                ) : (
                  <Field
                    label={`What Happened to ${item.name}`}
                    hideLabel
                    className="w-56 max-w-full"
                  >
                    <Select
                      items={REASONS}
                      value={reasons[item.id] ?? "missing"}
                      onValueChange={(next) => onReason(item.id, String(next))}
                    />
                  </Field>
                )}
              </li>
            ))}
            {extras.map(([code, count]) => (
              <li key={code} className="px-5 py-3 type-body-01">
                <span className="block font-mono font-medium text-text-primary">{code}</span>
                <span className="text-text-secondary">
                  {pieces(count)} not on this order, back to the driver
                </span>
              </li>
            ))}
          </ul>
          <p className="m-0 flex items-center gap-2 border-t border-border-subtle-01 px-5 py-3 type-body-01 text-text-secondary">
            <Icon icon={CheckCircle} weight="fill" className="text-support-success-icon" />
            The other {pieces(found)} are here.
          </p>
        </section>
      )}
      <SignOff
        title={record ? "Goods Received" : "Sign for the Goods"}
        statement={statement}
        defaultName="Nicole Parker"
        defaultRole="Main Store"
        roleLabel="Place"
        timeZone={ZONE}
        signLabel="Sign and Receive"
        record={record}
        onSign={async (made) => {
          await wait(500);
          onRecord(made);
          return made;
        }}
      />
    </div>
  );
}
