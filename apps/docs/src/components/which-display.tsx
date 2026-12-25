import { ArrowRight } from "@phosphor-icons/react";
import {
  AvatarGroup,
  Card,
  FormattedValue,
  Icon,
  ItemList,
  KeyValueList,
  LiveValue,
  Lozenge,
  Person,
  RelativeTime,
  SensitiveValue,
  Timeline,
} from "@vera-ui/react";
import type { ReactElement } from "react";
import { type Answer, WhichOne } from "./which-one";

const NOW = Date.UTC(2026, 11, 23, 14, 30);
const HOUR = 3_600_000;

const ANSWERS: Answer[] = [
  {
    label: "One Value",
    question: "What is special about it?",
    answers: [
      {
        label: "It Is a Number or Money",
        result: {
          name: "Formatted Value",
          href: "/components/formatted-value",
          why: "Commas, currency and decimals come out the same in the whole app.",
          part: <FormattedValue value={1438.5} type="currency" />,
        },
      },
      {
        label: "It Changes While People Look",
        result: {
          name: "Live Value",
          href: "/components/live-value",
          why: "It rolls to the new number, so nobody misses it.",
          part: <LiveValue value={1284} />,
        },
      },
      {
        label: "It Is a Moment",
        result: {
          name: "Relative Time",
          href: "/components/relative-time",
          why: "How long ago, with the exact time one step away.",
          part: <RelativeTime date={NOW - HOUR / 4} now={NOW} />,
        },
      },
      {
        label: "Not Everybody Should Read It",
        result: {
          name: "Sensitive Value",
          href: "/components/sensitive-value",
          why: "Covered until somebody asks, and covered again after a while.",
          part: <SensitiveValue label="Salary" value="$38,400" />,
        },
      },
    ],
  },
  {
    label: "People",
    question: "How many?",
    answers: [
      {
        label: "One",
        result: {
          name: "Person",
          href: "/components/person",
          why: "Face, name and role in one piece.",
          part: <Person name="Nicole Parker" description="Payroll Officer" />,
        },
      },
      {
        label: "Several",
        result: {
          name: "Avatar Group",
          href: "/components/avatar-group",
          why: "It fits in a table cell, and one press shows all the names.",
          part: (
            <AvatarGroup
              label="Assigned To"
              people={[
                { name: "Nicole Parker" },
                { name: "Tom Beckett" },
                { name: "Grace Oakley" },
                { name: "Arthur Reed" },
                { name: "Scott Foster" },
              ]}
            />
          ),
        },
      },
    ],
  },
  {
    label: "One Record",
    question: "What about it?",
    answers: [
      {
        label: "Its Facts",
        result: {
          name: "Key-Value List",
          href: "/components/key-value-list",
          why: "A label and its value, easy to look up.",
          part: (
            <KeyValueList
              layout="beside"
              className="w-60"
              items={[
                { label: "Plate", value: "OSM-9423" },
                { label: "Depot", value: "Providence" },
              ]}
            />
          ),
        },
      },
      {
        label: "Where It Is on Its Way",
        result: {
          name: "Timeline",
          href: "/components/timeline",
          why: "The past and what comes next, in one picture.",
          part: (
            <Timeline
              label="Order 4471"
              className="w-60"
              now={NOW}
              items={[
                { id: "1", title: "Left Albany", date: NOW - 2 * HOUR },
                { id: "2", title: "Arrives in Providence", due: NOW + 2 * HOUR },
              ]}
            />
          ),
        },
      },
    ],
  },
  {
    label: "Many Things",
    question: "How do people find the right one?",
    answers: [
      {
        label: "By Its Look",
        result: {
          name: "Card",
          href: "/components/card",
          why: "Room for a picture and a few facts.",
          part: (
            <div className="w-60">
              <Card
                eyebrow="OSM-9423"
                title="Delivery Van 4"
                status={<Lozenge tone="success">Ready</Lozenge>}
              />
            </div>
          ),
        },
      },
      {
        label: "By Its Name",
        result: {
          name: "Item List",
          href: "/components/item-list",
          why: "Four times as many on a screen as with cards.",
          part: (
            <ItemList
              label="Orders"
              className="w-60"
              items={[
                { id: "1", title: "Order 4471", description: "Brightwell Tires" },
                { id: "2", title: "Order 4470", description: "Camden Harbor" },
              ]}
            />
          ),
        },
      },
    ],
  },
];

/** Leads to the part that fits what people look up. */
export function WhichDisplay(): ReactElement {
  return (
    <WhichOne
      question="What do you want to show?"
      answers={ANSWERS}
      icon={<Icon icon={ArrowRight} />}
    />
  );
}
