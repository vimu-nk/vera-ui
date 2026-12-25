import { ArrowRight, Printer } from "@phosphor-icons/react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTrigger,
  Button,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerTrigger,
  Icon,
  IconButton,
  InfoTip,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  useToast,
} from "@vera-ui/react";
import type { ReactElement } from "react";
import { type Answer, WhichOne } from "./which-one";

function UndoButton() {
  const toast = useToast();
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast.show({
          title: "Order Archived",
          action: { label: "Undo", onClick: () => toast.success("Order Restored") },
        })
      }
    >
      Archive Order
    </Button>
  );
}

const ANSWERS: Answer[] = [
  {
    label: "Read Something",
    question: "How much is it?",
    answers: [
      {
        label: "The Name of an Icon",
        result: {
          name: "Tooltip",
          href: "/components/tooltip",
          why: "An Icon Button brings it along by itself.",
          part: <IconButton variant="secondary" icon={Printer} label="Print Label" />,
        },
      },
      {
        label: "A Sentence or Two",
        result: {
          name: "Info Tip",
          href: "/components/info-tip",
          why: "It opens with a tap, so it works on phones too.",
          part: (
            <p className="flex items-center gap-1 type-heading-compact-01">
              Gross Pay
              <InfoTip label="About Gross Pay">Everything you earned, before tax.</InfoTip>
            </p>
          ),
        },
      },
      {
        label: "A Whole Record",
        result: {
          name: "Drawer",
          href: "/components/drawer",
          why: "The list stays where it is, and the next record is one key away.",
          part: (
            <Drawer>
              <DrawerTrigger render={<Button variant="secondary" />}>Open Order</DrawerTrigger>
              <DrawerContent size="sm" title="Order 4471">
                Waiting for parts.
              </DrawerContent>
            </Drawer>
          ),
        },
      },
    ],
  },
  {
    label: "Do Something",
    question: "What is it?",
    answers: [
      {
        label: "Pick One of a Few Actions",
        result: {
          name: "Menu",
          href: "/components/menu",
          why: "A list of verbs that closes after the choice.",
          part: (
            <Menu>
              <MenuTrigger render={<Button variant="secondary" />}>Order 4471</MenuTrigger>
              <MenuContent>
                <MenuItem>Copy Link</MenuItem>
                <MenuItem>Print Order</MenuItem>
              </MenuContent>
            </Menu>
          ),
        },
      },
      {
        label: "Change a Few Settings",
        result: {
          name: "Popover",
          href: "/components/popover",
          why: "It stays open while people try things, and the page is still in sight.",
          part: (
            <Popover>
              <PopoverTrigger render={<Button variant="secondary" />}>Filter</PopoverTrigger>
              <PopoverContent title="Show" width="sm">
                <Checkbox label="On the Road" defaultChecked />
              </PopoverContent>
            </Popover>
          ),
        },
      },
      {
        label: "Fill In a Short Form",
        result: {
          name: "Dialog",
          href: "/components/dialog",
          why: "One task, with a clear start and end.",
          part: (
            <Dialog>
              <DialogTrigger render={<Button variant="secondary" />}>Add Vehicle</DialogTrigger>
              <DialogContent
                size="sm"
                title="Add Vehicle"
                footer={<DialogClose render={<Button />}>Add Vehicle</DialogClose>}
              >
                The fields go here.
              </DialogContent>
            </Dialog>
          ),
        },
      },
    ],
  },
  {
    label: "Decide Something",
    question: "Can it be taken back?",
    answers: [
      {
        label: "Yes",
        result: {
          name: "Toast",
          href: "/components/toast",
          why: "Don't ask at all. Do it, and offer Undo.",
          part: <UndoButton />,
        },
      },
      {
        label: "No",
        result: {
          name: "Alert Dialog",
          href: "/components/alert-dialog",
          why: "It says what is lost, and the safe answer is the easy one.",
          part: (
            <AlertDialog>
              <AlertDialogTrigger render={<Button variant="danger" />}>
                Delete Pay Stubs
              </AlertDialogTrigger>
              <AlertDialogContent
                title="Delete 12 Pay Stubs?"
                description="Employees can't open them any more. This can't be undone."
                actionLabel="Delete Pay Stubs"
              />
            </AlertDialog>
          ),
        },
      },
    ],
  },
];

/** Leads to the lightest overlay by asking what people want to do. */
export function WhichOverlay(): ReactElement {
  return (
    <WhichOne
      question="What do people want to do?"
      answers={ANSWERS}
      icon={<Icon icon={ArrowRight} />}
    />
  );
}
