import { ArrowRight } from "@phosphor-icons/react";
import {
  Banner,
  Button,
  EmptyState,
  Icon,
  InlineMessage,
  Lozenge,
  ProgressBar,
  SectionMessage,
  SkeletonGroup,
  SkeletonText,
  Spinner,
  StatusIndicator,
  Tag,
  useToast,
} from "@vera-ui/react";
import type { ReactElement } from "react";
import { type Answer, WhichOne } from "./which-one";

function ToastButton() {
  const toast = useToast();
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast.show({
          title: "Row Deleted",
          action: { label: "Undo", onClick: () => toast.success("Row Restored") },
        })
      }
    >
      Delete Row
    </Button>
  );
}

const ANSWERS: Answer[] = [
  {
    label: "Something Happened",
    question: "What does it change for people?",
    answers: [
      {
        label: "Nothing, It Worked",
        question: "Can they see it in the page?",
        answers: [
          {
            label: "No",
            result: {
              name: "Toast",
              href: "/components/toast",
              why: "A short note that goes by itself, with an Undo if it helps.",
              part: <ToastButton />,
            },
          },
          {
            label: "It Saves by Itself",
            result: {
              name: "Inline Message",
              href: "/components/inline-message",
              why: "Two quiet words where people are looking anyway.",
              part: (
                <InlineMessage state="saved" fadeAfter={0}>
                  Saved
                </InlineMessage>
              ),
            },
          },
        ],
      },
      {
        label: "They Need to Know",
        question: "What is it about?",
        answers: [
          {
            label: "This Page",
            result: {
              name: "Section Message",
              href: "/components/section-message",
              why: "It stays beside the thing that it is about.",
              part: (
                <SectionMessage tone="warning" title="Bay 3 Is Fully Booked">
                  New repairs go to Bay 4 until Monday.
                </SectionMessage>
              ),
            },
          },
          {
            label: "The Whole App",
            result: {
              name: "Banner",
              href: "/components/banner",
              why: "One line on top, on every page.",
              part: <Banner tone="info">Vera Works is offline on Sunday from 2:00 AM.</Banner>,
            },
          },
        ],
      },
    ],
  },
  {
    label: "People Wait",
    question: "Do you know how long it takes?",
    answers: [
      {
        label: "Yes",
        result: {
          name: "Progress Bar",
          href: "/components/progress-bar",
          why: "Waiting is easier when it moves.",
          part: <ProgressBar className="w-64" label="Importing Employees" value={60} />,
        },
      },
      {
        label: "No, but the Shape Is Known",
        result: {
          name: "Skeleton",
          href: "/components/skeleton",
          why: "The page doesn't jump when the data comes.",
          part: (
            <SkeletonGroup label="Loading Text" className="w-64">
              <SkeletonText lines={3} />
            </SkeletonGroup>
          ),
        },
      },
      {
        label: "No",
        result: {
          name: "Spinner",
          href: "/components/spinner",
          why: "For one to three seconds. Longer needs a bar.",
          part: <Spinner label="Loading Bays" />,
        },
      },
    ],
  },
  {
    label: "Something Has a State",
    question: "What kind of state?",
    answers: [
      {
        label: "Of a Record",
        result: {
          name: "Lozenge",
          href: "/components/lozenge",
          why: "Paid, Overdue, On Leave: a word with a color.",
          part: <Lozenge tone="danger">Overdue</Lozenge>,
        },
      },
      {
        label: "Of Something Live",
        result: {
          name: "Status Indicator",
          href: "/components/status-indicator",
          why: "It breathes while it runs, and flashes when it changes.",
          part: (
            <StatusIndicator status="success" pulse>
              Running
            </StatusIndicator>
          ),
        },
      },
      {
        label: "Only a Category",
        result: {
          name: "Tag",
          href: "/components/tag",
          why: "No good or bad side, and people can filter by it.",
          part: <Tag color="purple">Night Shift</Tag>,
        },
      },
    ],
  },
  {
    label: "There Is Nothing to Show",
    result: {
      name: "Empty State",
      href: "/components/empty-state",
      why: "It says why, and what to do about it.",
      part: (
        <EmptyState size="sm" headingLevel={3} title="No Vehicles Yet">
          Add the first one, or import a list.
        </EmptyState>
      ),
    },
  },
];

/** Leads to the right message by asking what is going on. */
export function WhichMessage(): ReactElement {
  return (
    <WhichOne question="What is going on?" answers={ANSWERS} icon={<Icon icon={ArrowRight} />} />
  );
}
