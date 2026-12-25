import {
  ActionBar,
  Button,
  InlineEdit,
  ItemList,
  KeyFigure,
  LayoutGrid,
  SetupChecklist,
  SplitView,
  Steps,
} from "@vera-ui/react";
import { type ReactElement, useState } from "react";
import { type Answer, WhichOne } from "./which-one";

function Orders() {
  const [open, setOpen] = useState<string | null>("4471");
  const orders = [
    { id: "4471", title: "Lansdowne Traders" },
    { id: "4468", title: "Beckett Motors" },
    { id: "4465", title: "Blue Harbor Hotels" },
  ];
  const order = orders.find((each) => each.id === open);
  return (
    <SplitView
      className="h-56 w-full"
      expandable={false}
      columns={[
        {
          id: "list",
          title: "Orders",
          width: 220,
          minWidth: 180,
          content: (
            <ItemList
              label="Orders"
              items={orders.map((each) => ({
                ...each,
                selected: each.id === open,
                onClick: () => setOpen(each.id),
              }))}
            />
          ),
        },
        ...(order
          ? [
              {
                id: "order",
                title: `Order ${order.id}`,
                minWidth: 180,
                padding: "md" as const,
                content: `${order.title} wants it on December 24.`,
              },
            ]
          : []),
      ]}
      onClose={() => setOpen(null)}
    />
  );
}

function JobTitle() {
  const [title, setTitle] = useState("Driver");
  return <InlineEdit label="Job Title" value={title} onSave={setTitle} />;
}

const ANSWERS: Answer[] = [
  {
    label: "Look Around",
    question: "What do they need to see?",
    answers: [
      {
        label: "How Things Stand",
        result: {
          name: "Layout Grid",
          href: "/components/layout-grid",
          why: "The same cards for everybody. If people want to arrange them, take the Dashboard Board.",
          wide: true,
          part: (
            <LayoutGrid min="9rem" className="w-full">
              <KeyFigure label="Open Orders" value={38} />
              <KeyFigure label="Late" value={5} />
            </LayoutGrid>
          ),
        },
      },
      {
        label: "One Record After the Other",
        result: {
          name: "Split View",
          href: "/components/split-view",
          why: "The list stays, so the next one is a click away.",
          wide: true,
          part: <Orders />,
        },
      },
    ],
  },
  {
    label: "Fill Something In",
    question: "How much is it?",
    answers: [
      {
        label: "One Value",
        result: {
          name: "Inline Edit",
          href: "/components/inline-edit",
          why: "Click it, change it, done.",
          part: <JobTitle />,
        },
      },
      {
        label: "A Page of Fields",
        result: {
          name: "Form Layout",
          href: "/components/form-layout",
          why: "Sections with a title, and an Action Bar that stays in view.",
          wide: true,
          part: (
            <ActionBar note="Draft saved 2 min ago" className="w-full">
              <Button variant="secondary">Cancel</Button>
              <Button>Add Employee</Button>
            </ActionBar>
          ),
        },
      },
      {
        label: "A Lot, and Rarely",
        result: {
          name: "Wizard",
          href: "/components/wizard",
          why: "Small steps, and everything is read back before the end.",
          part: (
            <Steps
              aria-label="Example Steps"
              current="job"
              steps={[
                { id: "person", label: "Person" },
                { id: "job", label: "Job" },
                { id: "check", label: "Check" },
              ]}
            />
          ),
        },
      },
      {
        label: "A Whole Spreadsheet",
        result: {
          name: "Import Steps",
          href: "/components/import-steps",
          why: "It matches the columns and lets people fix what is wrong before anything is saved.",
        },
      },
    ],
  },
  {
    label: "Get Started",
    result: {
      name: "Setup Checklist",
      href: "/components/setup-checklist",
      why: "One thing at a time, until the app is useful.",
      wide: true,
      part: (
        <SetupChecklist
          headingLevel={3}
          title="Set Up Vera Works"
          tasks={[
            { id: "company", title: "Add Your Company Details", done: true },
            {
              id: "people",
              title: "Add Your First Employees",
              done: false,
              time: "5 min",
              action: { label: "Import Employees" },
            },
          ]}
        />
      ),
    },
  },
];

/** Leads to the right part for a page by asking what people do on it. */
export function WhichLayout(): ReactElement {
  return <WhichOne question="What do people do on this page?" answers={ANSWERS} />;
}
