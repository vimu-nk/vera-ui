import {
  Button,
  Container,
  FormattedValue,
  Kbd,
  KeyValueList,
  Lozenge,
  RecordPager,
  StepTransition,
} from "@vera-ui/react";
import { useState } from "react";

const payStubs = [
  { name: "Martin Gardner", hours: 162, pay: 2480, before: 2480 },
  { name: "Diana Shaw", hours: 178, pay: 3104.5, before: 2716 },
  { name: "Kevin Mason", hours: 150, pay: 2215, before: 2215 },
];

export default function Example() {
  const [at, setAt] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const slip = payStubs[at] ?? payStubs[0];
  if (!slip) return null;
  const change = slip.pay - slip.before;
  const approved = done.includes(slip.name);
  return (
    <Container
      title={slip.name}
      className="w-[38rem] max-w-full"
      actions={
        <RecordPager
          noun="Pay Stub"
          shortcuts={false}
          position={at + 1}
          total={payStubs.length}
          onPrevious={at > 0 ? () => setAt(at - 1) : undefined}
          onNext={at < payStubs.length - 1 ? () => setAt(at + 1) : undefined}
        />
      }
      footer={
        <Button
          disabled={approved}
          focusableWhenDisabled
          endIcon={<Kbd keys={["enter"]} />}
          onClick={() => {
            setDone([...done, slip.name]);
            setAt(Math.min(at + 1, payStubs.length - 1));
          }}
        >
          {approved ? "Approved" : "Approve and Next"}
        </Button>
      }
    >
      <StepTransition step={at}>
        <KeyValueList
          columns={3}
          items={[
            { label: "Hours", value: slip.hours },
            {
              label: "Pay",
              value: <FormattedValue value={slip.pay} type="currency" decimals={2} />,
            },
            {
              label: "Against November",
              value: change ? (
                <Lozenge tone="warning">
                  <FormattedValue value={change} type="currency" signed />
                </Lozenge>
              ) : (
                "The same"
              ),
            },
          ]}
        />
      </StepTransition>
    </Container>
  );
}
