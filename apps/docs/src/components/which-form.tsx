import { ArrowRight } from "@phosphor-icons/react";
import {
  Checkbox,
  Combobox,
  DatePicker,
  Field,
  Icon,
  NumberInput,
  RadioGroup,
  Select,
  Slider,
  Switch,
  TextArea,
  TextInput,
} from "@vera-ui/react";
import type { ReactElement, ReactNode } from "react";
import { type Answer, WhichOne } from "./which-one";

const field = (label: string, control: ReactNode) => (
  <Field label={label} className="w-56">
    {control}
  </Field>
);
const people = ["Nicole Parker", "Arthur Reed", "Grace Oakley", "Tom Beckett"].map((name) => ({
  value: name,
  label: name,
}));

const ANSWERS: Answer[] = [
  {
    label: "They Pick",
    question: "How many choices are there?",
    answers: [
      {
        label: "On or Off",
        question: "When does it take effect?",
        answers: [
          {
            label: "At Once",
            result: {
              name: "Switch",
              href: "/components/switch",
              why: "A switch acts the moment people touch it, like the one on the wall.",
              part: <Switch label="Overtime Alerts" defaultChecked />,
            },
          },
          {
            label: "When the Form Is Sent",
            result: {
              name: "Checkbox",
              href: "/components/checkbox",
              why: "A check mark is part of the answer, and nothing happens before people send it.",
              part: <Checkbox label="Send Me a Copy" defaultChecked />,
            },
          },
        ],
      },
      {
        label: "Two to Five",
        result: {
          name: "Radio Group",
          href: "/components/radio-group",
          why: "All choices are in sight, so people compare before they pick.",
          part: (
            <RadioGroup
              label="Pay Frequency"
              defaultValue="month"
              options={[
                { value: "week", label: "Every Week" },
                { value: "month", label: "Every Month" },
              ]}
            />
          ),
        },
      },
      {
        label: "Up to Fifteen",
        result: {
          name: "Select",
          href: "/components/select",
          why: "It takes one line, and the list is short enough to read.",
          part: field("Employee", <Select placeholder="Choose Somebody" items={people} />),
        },
      },
      {
        label: "More",
        result: {
          name: "Combobox",
          href: "/components/combobox",
          why: "Two letters are quicker than two hundred lines.",
          part: field("Employee", <Combobox placeholder="Type a Name" items={people} />),
        },
      },
    ],
  },
  {
    label: "They Write",
    question: "What do they write?",
    answers: [
      {
        label: "A Few Words",
        result: {
          name: "Text Input",
          href: "/components/text-input",
          why: "One line, as wide as the answer you expect.",
          part: field("Employee ID", <TextInput placeholder="VW-0417" />),
        },
      },
      {
        label: "Sentences",
        result: {
          name: "Text Area",
          href: "/components/text-area",
          why: "It grows with the text, so people see all of it.",
          part: field("Reason for Leave", <TextArea rows={2} />),
        },
      },
      {
        label: "A Number",
        question: "Does the exact number matter?",
        answers: [
          {
            label: "Yes",
            result: {
              name: "Number Input",
              href: "/components/number-input",
              why: "It knows units, money and limits, and can be stepped with the arrow keys.",
              part: field("Overtime Hours", <NumberInput defaultValue={4} min={0} max={12} />),
            },
          },
          {
            label: "Roughly Is Fine",
            result: {
              name: "Slider",
              href: "/components/slider",
              why: "People drag until it feels right.",
              part: <Slider className="w-56" label="Volume" defaultValue={60} />,
            },
          },
        ],
      },
      {
        label: "A Date",
        result: {
          name: "Date Picker",
          href: "/components/date-picker",
          why: "Type a date that you know, or pick one that is near.",
          part: field("Due Date", <DatePicker />),
        },
      },
    ],
  },
];

/** Leads to the right input by asking how people answer. */
export function WhichForm(): ReactElement {
  return (
    <WhichOne
      question="How do people answer?"
      answers={ANSWERS}
      icon={<Icon icon={ArrowRight} />}
    />
  );
}
