import { Receipt } from "@phosphor-icons/react";
import type {
  Mention,
  MentionItem,
  MentionSource,
  RichNode,
  RichText,
  TemplateField,
} from "@vera-ui/editor";
import { Lozenge, Person } from "@vera-ui/react";
import { wait } from "../layout/wait";

export const people: MentionItem[] = [
  { id: "diana", label: "Diana Weatherby", description: "Finance Manager" },
  { id: "marcus", label: "Marcus Oakley", description: "Warehouse Lead" },
  { id: "nancy", label: "Nancy Parker", description: "Customer Care" },
  { id: "penny", label: "Penny Ramsey", description: "Payroll" },
  { id: "tomas", label: "Thomas Hughes", description: "Workshop" },
  { id: "yvonne", label: "Yvonne Tanner", description: "Student Services" },
];
export const invoices: MentionItem[] = [
  { id: "inv-2087", label: "INV-2087", description: "Lansdowne Timber Supplies", icon: Receipt },
  { id: "inv-2091", label: "INV-2091", description: "Harbor Print Co.", icon: Receipt },
  { id: "inv-2104", label: "INV-2104", description: "Albany Office Fittings", icon: Receipt },
];

const personCard = ({ id }: Mention) => {
  const person = people.find((each) => each.id === id);
  return person ? (
    <Person name={person.label} description={person.description} presence="online" />
  ) : null;
};
const invoiceCard = ({ id }: Mention) => {
  const invoice = invoices.find((each) => each.id === id);
  return invoice ? (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="font-semibold text-text-primary">{invoice.label}</p>
        <p className="type-helper-01 text-text-secondary">{invoice.description}</p>
      </div>
      <Lozenge tone="warning">Due Friday</Lozenge>
    </div>
  ) : null;
};
export const details = (mention: Mention) =>
  mention.trigger === "@" ? personCard(mention) : invoiceCard(mention);

export const sources: MentionSource[] = [
  { trigger: "@", label: "People", items: people, details: personCard },
  { trigger: "#", label: "Invoices", items: invoices, details: invoiceCard },
];

export const p = (...content: (string | RichNode)[]): RichNode => ({
  type: "paragraph",
  content: content.map((each) => (typeof each === "string" ? { type: "text", text: each } : each)),
});
export const marked = (text: string, ...types: string[]): RichNode => ({
  type: "text",
  text,
  marks: types.map((type) => ({ type })),
});
export const linked = (text: string, href: string): RichNode => ({
  type: "text",
  text,
  marks: [{ type: "link", attrs: { href } }],
});
const h = (level: number, text: string): RichNode => ({
  type: "heading",
  attrs: { level },
  content: [{ type: "text", text }],
});
export const at = (id: string): RichNode => {
  const person = people.find((each) => each.id === id);
  return { type: "mention", attrs: { id, label: person?.label, trigger: "@", href: null } };
};
export const inv = (id: string): RichNode => ({
  type: "mention",
  attrs: { id, label: id.toUpperCase(), trigger: "#", href: "#invoice" },
});
const cell = (type: string, text: string): RichNode => ({ type, content: [p(text)] });

export const doc = (...content: RichNode[]): RichText => ({ type: "doc", content });

/** A notice from a facilities team, with most of what a text can hold. */
export const notice: RichText = doc(
  h(2, "Moving to the New Workshop"),
  p(
    "The workshop moves to ",
    marked("Building C", "bold"),
    " on Saturday, January 9. Bays 1 to 6 open on Monday at ",
    marked("7:00 AM", "bold"),
    ". Questions go to ",
    at("tomas"),
    ".",
  ),
  h(3, "Before You Leave on Friday"),
  {
    type: "taskList",
    content: [
      {
        type: "taskItem",
        attrs: { checked: true },
        content: [p("Label your toolbox with your name")],
      },
      { type: "taskItem", attrs: { checked: true }, content: [p("Return borrowed tools")] },
      {
        type: "taskItem",
        attrs: { checked: false },
        content: [p("Empty the shelf under your bench")],
      },
    ],
  },
  h(3, "Who Goes Where"),
  {
    type: "table",
    content: [
      {
        type: "tableRow",
        content: [
          cell("tableHeader", "Team"),
          cell("tableHeader", "Bay"),
          cell("tableHeader", "First Day"),
        ],
      },
      {
        type: "tableRow",
        content: [
          cell("tableCell", "Tires and Brakes"),
          cell("tableCell", "1 and 2"),
          cell("tableCell", "Monday"),
        ],
      },
      {
        type: "tableRow",
        content: [
          cell("tableCell", "Electrical"),
          cell("tableCell", "4"),
          cell("tableCell", "Tuesday"),
        ],
      },
    ],
  },
  {
    type: "blockquote",
    content: [p("Park on Mill Road until the new gate opens on January 18.")],
  },
  p("The floor plan is on ", linked("the building page", "https://example.com/building-c"), "."),
);

export const letterFields: TemplateField[] = [
  { id: "name", label: "Employee Name", group: "Employee" },
  { id: "role", label: "Job Title", group: "Employee" },
  { id: "start", label: "Start Date", group: "Contract" },
  { id: "salary", label: "Monthly Salary", group: "Contract" },
  { id: "manager", label: "Manager", group: "Contract" },
];
const blank = (id: string): RichNode => ({
  type: "templateField",
  attrs: { id, label: letterFields.find((each) => each.id === id)?.label },
});
export const letter: RichText = doc(
  p("Dear ", blank("name"), ","),
  p(
    "We are happy to offer you the position of ",
    blank("role"),
    ". You start on ",
    blank("start"),
    " and report to ",
    blank("manager"),
    ".",
  ),
  p(
    "Your salary is ",
    { ...blank("salary"), marks: [{ type: "bold" }] },
    " before tax, paid on the 25th.",
  ),
  p("We look forward to working with you."),
);
export const hires = [
  {
    id: "alice",
    label: "Alice Shaw",
    values: {
      name: "Alice Shaw",
      role: "Payroll Assistant",
      start: "February 1, 2027",
      salary: "$1,850",
      manager: "Penny Ramsey",
    },
  },
  {
    id: "jonathan",
    label: "Jonathan Webster",
    values: {
      name: "Jonathan Webster",
      role: "Vehicle Technician",
      start: "February 15, 2027",
      salary: "",
    },
  },
];

/** Puts the cursor after the last letter, as Ctrl End does. */
export const toTheEnd = async (box: HTMLElement) => {
  box.focus();
  await wait(60);
  const selection = getSelection();
  selection?.selectAllChildren(box.lastElementChild ?? box);
  selection?.collapseToEnd();
  await wait(60);
};
