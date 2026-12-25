import {
  EventCalendar,
  GanttChart,
  KanbanBoard,
  ProcessDiagram,
  ResourceSchedule,
  WorkQueue,
} from "@vera-ui/react";
import type { ReactElement } from "react";
import { bays, day, events, jobs, project, ZONE } from "@/demos/planning";
import { type Answer, WhichOne } from "./which-one";

const ANSWERS: Answer[] = [
  {
    label: "Where Is It?",
    question: "Does it go through the same stages as everything else?",
    answers: [
      {
        label: "Yes, Like All the Others",
        result: {
          name: "Kanban Board",
          href: "/components/kanban-board",
          why: "One column for each stage. You see where things pile up.",
          wide: true,
          part: (
            <KanbanBoard
              label="Repairs"
              columns={[
                { id: "in", title: "Came In" },
                { id: "repair", title: "In Repair" },
                { id: "ready", title: "Ready", done: true },
              ]}
              cards={[
                { id: "1", column: "in", title: "Brake Check", note: "TAH-4573" },
                { id: "2", column: "repair", title: "Clutch Repair", note: "TUA-5125" },
                { id: "3", column: "ready", title: "Oil Change", note: "TKP-9375" },
              ]}
            />
          ),
        },
      },
      {
        label: "No, It Depends",
        result: {
          name: "Process Diagram",
          href: "/components/process-diagram",
          why: "It shows every way a case can take, and the one it took.",
          wide: true,
          part: (
            <ProcessDiagram
              label="Expense Claim"
              steps={[
                { id: "sent", title: "Sent", kind: "start" },
                { id: "large", title: "Over $100?", kind: "decision" },
                { id: "check", title: "Finance Checks" },
                { id: "paid", title: "Paid", kind: "end" },
              ]}
              links={[
                { from: "sent", to: "large" },
                { from: "large", to: "paid", label: "No" },
                { from: "large", to: "check", label: "Yes" },
                { from: "check", to: "paid" },
              ]}
              trail={[
                { step: "sent", at: day(-3) },
                { step: "large", at: day(-3) },
              ]}
              current="check"
              since={day(-2)}
            />
          ),
        },
      },
    ],
  },
  {
    label: "When Is It?",
    question: "What do you plan?",
    answers: [
      {
        label: "Events",
        result: {
          name: "Event Calendar",
          href: "/components/event-calendar",
          why: "Meetings, exams, holidays. Nothing has to share a room or a van.",
          wide: true,
          part: (
            <EventCalendar
              label="Coming Up"
              defaultView="agenda"
              views={["agenda", "month"]}
              items={events}
              timeZone={ZONE}
              maxHeight={360}
            />
          ),
        },
      },
      {
        label: "People, Vans or Rooms",
        result: {
          name: "Resource Schedule",
          href: "/components/resource-schedule",
          why: "A row for each, so you see the gaps. For shifts, take the Shift Schedule.",
          wide: true,
          part: (
            <ResourceSchedule
              label="Workshop"
              resourceLabel="Bay"
              resources={bays}
              items={jobs}
              timeZone={ZONE}
              hours={[7, 18]}
              views={["day"]}
            />
          ),
        },
      },
      {
        label: "A Project",
        result: {
          name: "Gantt Chart",
          href: "/components/gantt-chart",
          why: "It knows what waits for what, and tells you when it will be done.",
          wide: true,
          part: (
            <GanttChart
              label="New Payroll System"
              tasks={project}
              timeZone={ZONE}
              maxHeight={360}
            />
          ),
        },
      },
    ],
  },
  {
    label: "What Do I Do Next?",
    result: {
      name: "Work Queue",
      href: "/components/work-queue",
      why: "One at a time, in the right order. If something is on fire, take the Alert List.",
      wide: true,
      part: (
        <WorkQueue
          label="Expenses"
          items={[
            { id: "1", title: "Train to Raleigh, $48.20" },
            { id: "2", title: "Safety Boots, $79.00" },
          ]}
          itemId={(item) => item.id}
          itemTitle={(item) => item.title}
          actions={[
            {
              id: "approve",
              label: "Approve",
              done: "Approved",
              kind: "main",
              onRun: () => undefined,
            },
            {
              id: "decline",
              label: "Decline",
              done: "Declined",
              kind: "danger",
              onRun: () => undefined,
            },
          ]}
        >
          {() => "The receipt is there, and the date is right."}
        </WorkQueue>
      ),
    },
  },
];

/** Leads to the right part for a plan by asking what people want to know. */
export function WhichPlanning(): ReactElement {
  return <WhichOne question="What do people want to know?" answers={ANSWERS} />;
}
