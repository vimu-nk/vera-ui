import { SectionMessage, SegmentedControl } from "@vera-ui/react";
import { useState } from "react";

const MOMENTS = {
  worked: {
    label: "It Worked",
    feels: "Already thinking of the next thing.",
    tone: "success",
    title: "Leave Approved",
    text: "Harry has been told.",
    before: "Congratulations! Your request has been successfully processed.",
  },
  wait: {
    label: "It Takes Time",
    feels: "Impatient, and wants to know if there is time for a coffee.",
    tone: "info",
    title: "Working Out the Pay for 86 People",
    text: "This takes about four minutes. You can leave this page, and we'll tell you when it's done.",
    before: "Please wait while your request is being processed...",
  },
  failed: {
    label: "It Failed",
    feels: "Worried about the money.",
    tone: "danger",
    title: "The Bank Didn't Answer",
    text: "Nothing has been paid, and your list is safe. Try again in a few minutes.",
    before: "Oops! Something went wrong. Error 504.",
  },
  serious: {
    label: "It's Serious",
    feels: "About to do something that can't be taken back.",
    tone: "warning",
    title: "This Pays $212,480 to 86 People",
    text: "Banks can't call a payment back once it has left. It leaves at 4:00 PM.",
    before: "Are you sure you want to continue?",
  },
} as const;

export default function Example() {
  const [moment, setMoment] = useState<keyof typeof MOMENTS>("failed");
  const { feels, tone, title, text, before } = MOMENTS[moment];
  return (
    <div className="mx-auto grid max-w-xl gap-5">
      <SegmentedControl
        aria-label="Moment"
        className="max-w-full justify-self-start overflow-x-auto"
        value={moment}
        onValueChange={(next) => setMoment(next as keyof typeof MOMENTS)}
        options={Object.entries(MOMENTS).map(([value, { label }]) => ({ value, label }))}
      />
      <SectionMessage tone={tone} title={title} headingLevel={4}>
        {text}
      </SectionMessage>
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 type-body-01">
        <dt className="text-text-secondary">The Reader</dt>
        <dd className="m-0">{feels}</dd>
        <dt className="text-text-secondary">Not This</dt>
        <dd className="m-0 text-text-secondary line-through">{before}</dd>
      </dl>
    </div>
  );
}
