import { ArrowRight, MapTrifold, PencilSimple } from "@phosphor-icons/react";
import {
  Button,
  ButtonGroup,
  CopyButton,
  FloatingActionButton,
  Icon,
  IconButton,
  Link,
  MenuItem,
  OverflowMenu,
  SegmentedControl,
  SplitButton,
  ToggleButton,
  Toolbar,
} from "@vera-ui/react";
import type { ReactElement, ReactNode } from "react";
import { type Answer, WhichOne } from "./which-one";

const row = (part: ReactNode, words: string) => (
  <div className="flex w-full max-w-72 items-center justify-between gap-4 border-border-subtle-01 border-y py-2 type-body-01">
    {words}
    {part}
  </div>
);

const ANSWERS: Answer[] = [
  {
    label: "Go to Another Page",
    result: {
      name: "Link",
      href: "/components/link",
      why: "The address changes, so people expect to open it in a new tab and to go back from it.",
      part: <Link href="/components/link">See who is on leave</Link>,
    },
  },
  {
    label: "Start Something",
    question: "How many actions are there?",
    answers: [
      {
        label: "One",
        question: "Where does it sit?",
        answers: [
          {
            label: "On a Page or in a Form",
            result: {
              name: "Button",
              href: "/components/button",
              why: "There is room for words, and words are always the clearest.",
              part: <Button>Approve Payroll</Button>,
            },
          },
          {
            label: "In a Tight Row",
            result: {
              name: "Icon Button",
              href: "/components/icon-button",
              why: "An icon that everybody knows takes less room. Its label still shows as a tooltip.",
              part: row(
                <IconButton icon={PencilSimple} label="Edit Booking" />,
                "Bay 4: Toyota Hiace",
              ),
            },
          },
          {
            label: "Over a Phone Screen",
            result: {
              name: "Floating Action Button",
              href: "/components/floating-action-button",
              why: "It stays under the thumb while people scroll, and hides by itself on wider screens.",
              part: (
                <div className="relative h-20 w-20">
                  <FloatingActionButton label="New Trip" position="absolute" showOn="always" />
                </div>
              ),
            },
          },
        ],
      },
      {
        label: "Two or Three",
        result: {
          name: "Button Group",
          href: "/components/button-group",
          why: "They belong together, and everybody can see what the choices are.",
          part: (
            <ButtonGroup aria-label="Leave Request">
              <Button>Approve</Button>
              <Button variant="secondary">Decline</Button>
            </ButtonGroup>
          ),
        },
      },
      {
        label: "Many",
        question: "What are they like?",
        answers: [
          {
            label: "Ways to Do the Same Thing",
            result: {
              name: "Split Button",
              href: "/components/menu-button",
              why: "The usual way takes one click, and the arrow holds the others.",
              part: (
                <SplitButton menu={<MenuItem>Save as Draft</MenuItem>}>Save Timesheet</SplitButton>
              ),
            },
          },
          {
            label: "Tools for One Thing",
            result: {
              name: "Toolbar",
              href: "/components/toolbar",
              why: "People use several in a row. What doesn't fit moves into a menu.",
              part: (
                <div className="w-64 max-w-full">
                  <Toolbar
                    aria-label="Route Tools"
                    framed
                    actions={[
                      { id: "edit", label: "Edit Route", icon: PencilSimple, showLabel: true },
                      { id: "map", label: "Open Map", icon: MapTrifold, showLabel: true },
                      { id: "next", label: "Next Stop", icon: ArrowRight, showLabel: true },
                    ]}
                  />
                </div>
              ),
            },
          },
          {
            label: "Rarely Used",
            result: {
              name: "Overflow Menu",
              href: "/components/menu-button",
              why: "They stay close without taking room from what people do every day.",
              part: row(
                <OverflowMenu label="Actions for Bay 4">
                  <MenuItem>Duplicate</MenuItem>
                  <MenuItem>Archive</MenuItem>
                </OverflowMenu>,
                "Bay 4: Toyota Hiace",
              ),
            },
          },
        ],
      },
    ],
  },
  {
    label: "Change What They See",
    question: "What changes?",
    answers: [
      {
        label: "One Thing, On or Off",
        result: {
          name: "Toggle Button",
          href: "/components/toggle-button",
          why: "It stays pressed, so people see that it is on.",
          part: (
            <ToggleButton icon={MapTrifold} defaultPressed>
              Show Map
            </ToggleButton>
          ),
        },
      },
      {
        label: "One View out of a Few",
        result: {
          name: "Segmented Control",
          href: "/components/segmented-control",
          why: "All views are in sight, and one of them is always chosen.",
          part: (
            <SegmentedControl
              aria-label="Time Range"
              defaultValue="week"
              options={[
                { value: "day", label: "Day" },
                { value: "week", label: "Week" },
                { value: "month", label: "Month" },
              ]}
            />
          ),
        },
      },
    ],
  },
  {
    label: "Take a Value with Them",
    result: {
      name: "Copy Button",
      href: "/components/copy-button",
      why: "It copies in one click and says that it worked.",
      part: <CopyButton value="INV-2026-0418" label="Copy Invoice Number" />,
    },
  },
];

export const WhichAction = (): ReactElement => (
  <WhichOne
    question="What do people want to do?"
    answers={ANSWERS}
    icon={<Icon icon={ArrowRight} />}
  />
);
