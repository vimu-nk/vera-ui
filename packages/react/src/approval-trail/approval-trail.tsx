import {
  BellRinging,
  Check,
  CheckCircle,
  Circle,
  Clock,
  MinusCircle,
  XCircle,
} from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useState } from "react";
import { Avatar, type AvatarImage } from "../avatar/avatar";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import type { DateValue } from "../lib/time";
import { useNow } from "../lib/time";
import { useWords } from "../lib/use-words";
import { RelativeTime } from "../relative-time/relative-time";
import { approvalTrailWords } from "./words";

export type ApprovalDecision = "waiting" | "approved" | "declined";

export interface Approver {
  /** Needed when two approvers share a name. */
  id?: string;
  name: string;
  image?: AvatarImage;
  /** Role or team: "Finance Manager". */
  description?: string;
  /** What they decided. @default "waiting" */
  decision?: ApprovalDecision;
  /** When they decided. */
  date?: DateValue;
  /** What they wrote with it. Always ask for one when someone declines. */
  note?: ReactNode;
  /** Who they decided for, when someone stood in: "Kevin Mason". */
  onBehalfOf?: string;
}

export interface ApprovalStage {
  id: string;
  /** In Title Case: "Line Manager". */
  title: string;
  /** Everybody who is asked in this stage. */
  people: readonly Approver[];
  /** How many must approve: everyone, any one, or a number. @default "all" */
  needs?: "all" | "any" | number;
  /** When it reached this stage, to say how long it has waited. */
  since?: Date | number;
}

export type ApprovalState = "waiting" | "approved" | "declined";
type StageState = "approved" | "declined" | "waiting" | "todo" | "stopped";

function needed(stage: ApprovalStage): number {
  if (stage.needs === "any") return 1;
  if (typeof stage.needs === "number") return Math.min(stage.needs, stage.people.length);
  return stage.people.length;
}

/** Works out each stage, and the whole request, from who decided what. */
export function approvalState(stages: readonly ApprovalStage[]): {
  state: ApprovalState;
  /** The stage it is waiting in or was declined in. */
  current: number;
} {
  for (const [index, stage] of stages.entries()) {
    const approved = stage.people.filter((person) => person.decision === "approved").length;
    if (approved >= needed(stage)) continue;
    const declined = stage.people.filter((person) => person.decision === "declined").length;
    const stopped = stage.people.length - declined < needed(stage);
    return { state: stopped ? "declined" : "waiting", current: index };
  }
  return { state: "approved", current: stages.length };
}

export interface ApprovalTrailProps {
  /** In the order they are asked. */
  stages: readonly ApprovalStage[];
  /** Names it for screen readers: "Leave Request Approval". */
  label: string;
  /** Shows a Remind button beside each person it waits for. Return a promise while it sends. */
  onRemind?: (person: Approver, stage: ApprovalStage) => unknown;
  /** Approve and Decline, shown in the current stage when this person's decision is next. */
  actions?: ReactNode;
  /** Hides the line at the top that says where the request stands. @default false */
  hideSummary?: boolean;
  /** @default 3 */
  headingLevel?: 2 | 3 | 4;
  /** For tests and previews: the time to measure from. */
  now?: number;
  className?: string;
}

const LOOK = {
  approved: [CheckCircle, "text-approval-approved"],
  declined: [XCircle, "text-approval-declined"],
  waiting: [Clock, "text-approval-waiting"],
  todo: [Circle, "text-approval-todo"],
  stopped: [MinusCircle, "text-approval-todo"],
} as const;

function names(people: readonly Approver[], words: typeof approvalTrailWords): string {
  const [first, second] = people;
  if (!first) return "";
  if (!second) return first.name;
  if (people.length === 2) return words.two(first.name, second.name);
  return words.many(first.name, people.length - 1);
}

/**
 * Where a request stands: who approved, who it waits for and who comes next, with their notes.
 * Several people can decide at one stage, together or any one of them. The state is worked out
 * from the decisions, so it can never disagree with them.
 */
export function ApprovalTrail({
  stages,
  label,
  onRemind,
  actions,
  hideSummary = false,
  headingLevel = 3,
  now: fixedNow,
  className,
}: ApprovalTrailProps): ReactElement {
  const words = useWords("approvalTrail", approvalTrailWords);
  const ticking = useNow();
  const now = fixedNow ?? ticking;
  const { state, current } = approvalState(stages);
  const Heading = `h${headingLevel}` as const;
  const at = stages[current];
  const waitingFor =
    at?.people.filter((person) => (person.decision ?? "waiting") === "waiting") ?? [];
  const refused = at?.people.find((person) => person.decision === "declined");

  const summary =
    state === "approved"
      ? words.approved
      : state === "declined"
        ? words.declinedBy(refused?.name ?? "")
        : at?.needs === "any" && waitingFor.length > 1
          ? words.waitingForAny(waitingFor.length)
          : words.waitingFor(names(waitingFor, words));
  const [SummaryIcon, color] = LOOK[state];

  return (
    <section aria-label={label} className={cn("min-w-0", className)}>
      {!hideSummary && (
        <p
          role="status"
          className="mb-4 flex items-center gap-3 type-heading-compact-01 text-approval-stage"
        >
          <span
            key={state}
            className={cn(
              "flex w-6 shrink-0 animate-pop justify-center reduced-motion:animate-none",
              color,
            )}
          >
            <Icon icon={SummaryIcon} weight="fill" />
          </span>
          {summary}
        </p>
      )}
      <ol className="list-none">
        {stages.map((stage, index) => {
          const own: StageState =
            index < current
              ? "approved"
              : index === current
                ? state
                : state === "declined"
                  ? "stopped"
                  : "todo";
          const [StageIcon, stageColor] = LOOK[own];
          const last = index === stages.length - 1;
          const live = own === "waiting";
          // The waiting step has a box, and its icon stands lower by the space inside.
          const beforeLive = index + 1 === current && state === "waiting";
          const count = stage.people.length;
          const need = needed(stage);
          const rule =
            count < 2
              ? null
              : need === count
                ? words.allMust(count)
                : need === 1
                  ? words.anyOf(count)
                  : words.someMust(need, count);
          return (
            <li
              key={stage.id}
              data-state={own}
              aria-current={live ? "step" : undefined}
              className="relative flex min-w-0 gap-3"
            >
              <span className="relative flex w-6 shrink-0 justify-center" aria-hidden="true">
                <span
                  key={own}
                  className={cn(
                    "flex h-7 items-center",
                    live && "mt-3",
                    stageColor,
                    own === "approved" && "animate-pop reduced-motion:animate-none",
                  )}
                >
                  <Icon
                    icon={StageIcon}
                    weight={own === "todo" || own === "stopped" ? "regular" : "fill"}
                  />
                </span>
                {!last && (
                  <span
                    className={cn(
                      "absolute top-7 bottom-0 w-0.5 overflow-hidden rounded-full bg-approval-line",
                      live && "top-10",
                      beforeLive && "-bottom-3",
                    )}
                  >
                    <span
                      className="absolute inset-0 origin-top bg-approval-line-done transition-[scale] duration-slow-01 ease-productive-standard reduced-motion:transition-none"
                      style={{ scale: own === "approved" ? "1 1" : "1 0" }}
                    />
                  </span>
                )}
              </span>
              <div
                className={cn(
                  "min-w-0 flex-1",
                  !last && "mb-4 compact:mb-3",
                  live && "rounded-approval bg-approval-current-background px-3.5 py-3",
                )}
              >
                <div className="flex min-h-7 flex-wrap items-center gap-x-2">
                  <Heading
                    className={cn(
                      "type-heading-compact-01",
                      own === "todo" || own === "stopped"
                        ? "text-approval-stage-todo"
                        : "text-approval-stage",
                    )}
                  >
                    {stage.title}
                    <span className="sr-only">, {words[own]}</span>
                  </Heading>
                  {rule && <span className="type-helper-01 text-approval-text">{rule}</span>}
                </div>
                <ul className="mt-0.5 flex flex-col">
                  {stage.people.map((person) => (
                    <PersonRow
                      key={person.id ?? person.name}
                      person={person}
                      stage={stage}
                      state={own}
                      now={now}
                      fixedNow={fixedNow}
                      onRemind={live ? onRemind : undefined}
                    />
                  ))}
                </ul>
                {live && actions && (
                  <div className="mt-2 mb-1 flex flex-wrap items-center gap-2">{actions}</div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function PersonRow({
  person,
  stage,
  state,
  now,
  fixedNow,
  onRemind,
}: {
  person: Approver;
  stage: ApprovalStage;
  state: StageState;
  now: number;
  fixedNow?: number;
  onRemind?: ApprovalTrailProps["onRemind"];
}) {
  const words = useWords("approvalTrail", approvalTrailWords);
  const [sent, setSent] = useState<"no" | "sending" | "yes">("no");
  const decision = person.decision ?? "waiting";
  const days = stage.since ? Math.floor((now - Number(stage.since)) / 86_400_000) : 0;
  const remind = async () => {
    setSent("sending");
    try {
      await onRemind?.(person, stage);
      setSent("yes");
    } catch {
      setSent("no");
    }
  };

  let says: ReactNode = null;
  if (decision === "approved" || decision === "declined") {
    says = (
      <>
        <span
          className={cn(
            "font-medium",
            decision === "declined" ? "text-text-error" : "text-approval-stage",
          )}
        >
          {words[decision]}
        </span>
        {person.onBehalfOf && ` ${words.onBehalfOf(person.onBehalfOf)}`}
        {person.date && (
          <>
            {" "}
            <RelativeTime date={person.date} now={fixedNow} />
          </>
        )}
      </>
    );
  } else if (state === "waiting") {
    says = days >= 1 ? words.waitingDays(days) : words.waiting;
  } else if (state === "approved" || state === "declined" || state === "stopped") {
    says = words.notNeeded;
  }

  return (
    <li className="py-1">
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar
          name={person.name}
          image={person.image}
          size={person.description ? "lg" : "md"}
          decorative
        />
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3">
          <span className="flex min-w-0 flex-col">
            <span className="truncate type-body-compact-01 text-approval-stage">{person.name}</span>
            {person.description && (
              <span className="truncate type-helper-01 text-approval-text">
                {person.description}
              </span>
            )}
          </span>
          <span className="flex shrink-0 items-center gap-2 type-helper-01 text-approval-text">
            <span>{says}</span>
            {onRemind && decision === "waiting" && (
              <Button
                variant="ghost"
                size="sm"
                loading={sent === "sending"}
                disabled={sent === "yes"}
                focusableWhenDisabled
                startIcon={<Icon icon={sent === "yes" ? Check : BellRinging} />}
                onClick={remind}
              >
                {sent === "yes" ? words.reminded : words.remind}
                <span className="sr-only"> {person.name}</span>
              </Button>
            )}
          </span>
        </div>
      </div>
      {person.note && (
        <blockquote
          className={cn(
            "mt-1.5 mb-1 rounded-control bg-approval-note-background px-3 py-2 type-body-compact-01 text-approval-note-text",
            person.description ? "ms-10.5" : "ms-8.5",
          )}
        >
          {person.note}
        </blockquote>
      )}
    </li>
  );
}
