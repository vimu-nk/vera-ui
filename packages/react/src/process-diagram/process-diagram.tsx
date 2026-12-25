import { Check, Prohibit } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { resolveLocale } from "../lib/locale";
import { formatAgo, formatExact, isDayOnly, readDate, useNow } from "../lib/time";
import { useWidth } from "../lib/use-width";
import { Popover, PopoverContent } from "../popover/popover";
import {
  layOutProcess,
  NODE,
  type PlacedStep,
  type ProcessLink,
  type ProcessStep,
  type ProcessVisit,
  type StepState,
  statesOf,
} from "./layout";

export interface ProcessDiagramProps<Step extends ProcessStep = ProcessStep> {
  /** Names the diagram, in Title Case: "Purchase Approval". */
  label: string;
  /** Every step a case can go through. */
  steps: readonly Step[];
  /** What leads to what. The first way out of a step runs straight on. */
  links: readonly ProcessLink[];
  /** The steps this case went through, oldest first. */
  trail?: readonly ProcessVisit[];
  /** Where the case is now: one step, or several at the same time. */
  current?: string | readonly string[];
  /** When it got there, to say how long it has been waiting. */
  since?: Date | string;
  /** The step where it was stopped, and why. */
  stopped?: { step: string; reason?: string };
  /** More in the details of a step, such as a link to a document. */
  renderDetails?: (step: Step) => ReactNode;
  className?: string;
}

const STATE_WORDS: Record<StepState, string> = {
  done: "done",
  current: "now",
  ahead: "still to come",
  skipped: "not needed",
  stopped: "stopped",
};

/**
 * The steps and branches of a process, and where this case is now. The way it took is a dark
 * line, the step it waits for is solid, and branches that can no longer happen are dashed. Give
 * steps a lane to show who does what. It only shows: people read it, apps decide it. On a phone
 * the steps stand below each other.
 */
export function ProcessDiagram<Step extends ProcessStep = ProcessStep>({
  label,
  steps,
  links,
  trail = [],
  current = [],
  since,
  stopped,
  renderDetails,
  className,
}: ProcessDiagramProps<Step>): ReactElement {
  const [frame, width] = useWidth<HTMLDivElement>();
  const phone = width > 0 && width < 560;
  const settings = useFormat();
  const locale = resolveLocale(settings.locale);
  const now = useNow();
  const layout = useMemo(() => layOutProcess(steps, links), [steps, links]);
  const currentKey = (typeof current === "string" ? [current] : current).join("\n");
  const here = useMemo(() => (currentKey ? currentKey.split("\n") : []), [currentKey]);
  const states = useMemo(
    () => statesOf(steps, links, trail, here, stopped?.step),
    [steps, links, trail, here, stopped?.step],
  );
  const taken = useMemo(() => {
    const path = [...trail.map((visit) => visit.step), ...(stopped ? [stopped.step] : here)];
    const pairs = new Set<string>();
    // Steps that ran side by side are joined to the latest one that leads to them.
    path.forEach((to, i) => {
      for (let j = i - 1; j >= 0; j -= 1)
        if (links.some((link) => link.from === path[j] && link.to === to)) {
          pairs.add(`${path[j]} ${to}`);
          break;
        }
    });
    return pairs;
  }, [trail, here, stopped, links]);
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLOListElement>(null);

  // Opens with the present step in sight.
  const first = here[0] ?? stopped?.step;
  useEffect(() => {
    const el = box.current;
    const at = layout.steps.find((each) => each.step.id === first);
    if (el && at && width > 0 && layout.width > el.clientWidth)
      el.scrollLeft = Math.max(0, at.x - el.clientWidth / 2 + NODE.width / 2);
  }, [first, layout, width]);

  // In the order people read: by column, then from top to bottom.
  const order = useMemo(
    () => [...layout.steps].sort((a, b) => a.column - b.column || a.y - b.y),
    [layout],
  );
  const titleOf = (id: string) => steps.find((step) => step.id === id)?.title ?? id;
  const visitsOf = (id: string) => trail.filter((visit) => visit.step === id);
  /** "2 hr ago" on the same day, "Dec 18" after that. */
  const when = (at: ProcessVisit["at"]): string => {
    if (at === undefined) return "";
    const plain = isDayOnly(at);
    if (!plain && Math.abs(now - readDate(at).getTime()) < 86_400_000)
      return formatAgo(readDate(at), now, settings.locale, settings.timeZone);
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      timeZone: plain ? "UTC" : settings.timeZone,
    }).format(readDate(at));
  };
  /** The small line under the title. */
  const metaOf = (id: string): string => {
    const state = states.get(id);
    if (state === "current")
      return since ? `Since ${when(since)}`.replace("Since in", "In") : "Now";
    if (state === "stopped") return "Stopped here";
    if (state === "skipped") return "Not needed";
    const last = visitsOf(id).at(-1);
    return last ? [last.by, when(last.at)].filter(Boolean).join(", ") : "";
  };
  const wordsOf = (step: ProcessStep) => {
    const next = links.filter((link) => link.from === step.id);
    const state = states.get(step.id) as StepState;
    return [
      step.title,
      step.lane,
      trail.length > 0 || here.length > 0 ? STATE_WORDS[state] : "",
      state === "done" ? metaOf(step.id) : "",
      next.length > 0
        ? `then ${next.map((link) => (link.label ? `${link.label}: ${titleOf(link.to)}` : titleOf(link.to))).join(", or ")}`
        : "",
    ]
      .filter(Boolean)
      .join(", ");
  };
  const press = (event: KeyboardEvent, id: string) => {
    const i = order.findIndex((each) => each.step.id === id);
    const { key } = event;
    const next =
      key === "ArrowRight" || key === "ArrowDown"
        ? order[i + 1]
        : key === "ArrowLeft" || key === "ArrowUp"
          ? order[i - 1]
          : key === "Home"
            ? order[0]
            : key === "End"
              ? order.at(-1)
              : undefined;
    if (!next) return;
    event.preventDefault();
    setActive(next.step.id);
    const el = body.current?.querySelector<HTMLElement>(
      `[data-step="${CSS.escape(next.step.id)}"]`,
    );
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };
  const tabStop = active ?? first ?? order[0]?.step.id;
  const chosen = open ? steps.find((step) => step.id === open) : undefined;
  const buttonOf = (step: ProcessStep) => ({
    type: "button" as const,
    "data-step": step.id,
    "aria-haspopup": "dialog" as const,
    "aria-current": here.includes(step.id) ? ("step" as const) : undefined,
    tabIndex: tabStop === step.id ? 0 : -1,
    onFocus: () => setActive(step.id),
    onKeyDown: (event: KeyboardEvent) => press(event, step.id),
    onClick: () => setOpen(step.id),
  });

  return (
    <section aria-label={label} ref={frame} className={cn("min-w-0", className)}>
      {phone ? (
        <ol ref={body} className="m-0 list-none p-0">
          {order.map(({ step }, i) => {
            const state = states.get(step.id) as StepState;
            const next = links.filter((link) => link.from === step.id);
            const meta = [step.lane, metaOf(step.id)].filter(Boolean).join(" · ");
            const ink = state === "done" || state === "current" || state === "stopped";
            return (
              <li key={step.id} className="relative flex gap-3 pb-3 last:pb-0">
                {i < order.length - 1 && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-6 bottom-0 left-[11px] w-0.5",
                      state === "done" ? "bg-process-line-taken" : "bg-process-line",
                    )}
                  />
                )}
                <Mark state={state} step={step} />
                <button
                  {...buttonOf(step)}
                  className="min-w-0 flex-1 cursor-pointer rounded-process bg-transparent p-0 text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <span className="sr-only">{wordsOf(step)}</span>
                  <span aria-hidden className="block">
                    <span
                      className={cn(
                        "block type-body-compact-01 leading-6",
                        ink ? "font-medium text-process-title" : "text-process-text",
                      )}
                    >
                      {step.title}
                    </span>
                    {meta && (
                      <span
                        className={cn(
                          "block type-helper-01",
                          state === "stopped" ? "text-process-stopped-text" : "text-process-text",
                        )}
                      >
                        {meta}
                      </span>
                    )}
                    {next.some((link) => link.label) &&
                      next.map((link) => (
                        <span
                          key={link.to}
                          className={cn(
                            "block type-helper-01 text-process-text",
                            taken.has(`${step.id} ${link.to}`) && "font-medium text-process-title",
                          )}
                        >
                          {link.label}: {titleOf(link.to)}
                        </span>
                      ))}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      ) : (
        width > 0 && (
          <div
            ref={box}
            className={cn(
              "overflow-x-auto overscroll-x-contain",
              layout.lanes.length > 0 &&
                "rounded-process border border-process-lane-border bg-process-lane",
            )}
          >
            <div className="flex w-max min-w-full">
              {layout.lanes.length > 0 && (
                <div
                  aria-hidden
                  className="sticky left-0 z-10 w-32 shrink-0 border-process-lane-border border-e bg-process-lane"
                >
                  {layout.lanes.map((lane, i) => (
                    <div
                      key={lane.name}
                      className={cn(
                        "flex items-center px-3 type-label-01 font-medium text-process-lane-title",
                        i > 0 && "border-process-lane-border border-t",
                      )}
                      style={{ height: lane.height }}
                    >
                      {lane.name}
                    </div>
                  ))}
                </div>
              )}
              <div className="relative grow" style={{ width: layout.width, height: layout.height }}>
                {layout.lanes.map((lane, i) =>
                  i > 0 ? (
                    <span
                      key={lane.name}
                      aria-hidden
                      className="absolute inset-x-0 h-px bg-process-lane-border"
                      style={{ top: lane.y }}
                    />
                  ) : null,
                )}
                <svg
                  aria-hidden="true"
                  width={layout.width}
                  height={layout.height}
                  className="pointer-events-none absolute inset-0"
                >
                  {[...layout.links]
                    .sort(
                      (a, b) =>
                        Number(taken.has(`${a.link.from} ${a.link.to}`)) -
                        Number(taken.has(`${b.link.from} ${b.link.to}`)),
                    )
                    .map(({ link, path, tip }) => {
                      const on = taken.has(`${link.from} ${link.to}`);
                      const dead = !on && states.get(link.to) === "skipped";
                      const { x, y } = tip;
                      return (
                        <g
                          key={`${link.from} ${link.to} ${link.label}`}
                          className={cn(on ? "text-process-line-taken" : "text-process-line")}
                        >
                          <path
                            d={path}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={on ? 2 : 1.25}
                            strokeDasharray={dead ? "3 4" : undefined}
                          />
                          <path
                            fill="currentColor"
                            d={
                              tip.way === "right"
                                ? `M${x - 6},${y - 4}L${x},${y}L${x - 6},${y + 4}z`
                                : `M${x - 4},${y + 6}L${x},${y}L${x + 4},${y + 6}z`
                            }
                          />
                        </g>
                      );
                    })}
                </svg>
                {layout.links.map(({ link, label: at }) =>
                  at && link.label ? (
                    <span
                      key={`${link.from} ${link.to} ${link.label}`}
                      aria-hidden
                      className={cn(
                        "absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap px-1 type-label-01",
                        layout.lanes.length > 0 ? "bg-process-lane" : "bg-process-label-background",
                        taken.has(`${link.from} ${link.to}`)
                          ? "font-medium text-process-title"
                          : "text-process-label",
                      )}
                      style={{ left: at.x, top: at.y }}
                    >
                      {link.label}
                    </span>
                  ) : null,
                )}
                <ol ref={body} className="m-0 list-none p-0">
                  {order.map((each) => (
                    <Node
                      key={each.step.id}
                      placed={each}
                      state={states.get(each.step.id) as StepState}
                      meta={metaOf(each.step.id)}
                      words={wordsOf(each.step)}
                      button={buttonOf(each.step)}
                    />
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )
      )}
      <Popover open={open !== null} onOpenChange={(on) => !on && setOpen(null)}>
        {chosen && (
          <PopoverContent
            anchor={() =>
              body.current?.querySelector<HTMLElement>(`[data-step="${CSS.escape(chosen.id)}"]`) ??
              null
            }
            finalFocus={() =>
              body.current?.querySelector<HTMLElement>(`[data-step="${CSS.escape(chosen.id)}"]`) ??
              true
            }
            align="start"
            title={chosen.title}
            description={chosen.lane}
          >
            <div className="flex flex-col gap-2 type-body-compact-01 text-popover-text">
              {here.includes(chosen.id) && (
                <span>The case is here now{since ? `, since ${when(since)}` : ""}.</span>
              )}
              {states.get(chosen.id) === "skipped" && (
                <span>This case doesn't need this step.</span>
              )}
              {stopped?.step === chosen.id && (
                <span className="text-process-stopped-text">
                  Stopped here{stopped.reason ? `: ${stopped.reason}` : "."}
                </span>
              )}
              {visitsOf(chosen.id).map((visit, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: a history only grows at its end
                <span key={i}>
                  <span className="font-medium">{visit.by ?? "Done"}</span>
                  {visit.at !== undefined && (
                    <span className="tabular-nums">
                      ,{" "}
                      {isDayOnly(visit.at)
                        ? when(visit.at)
                        : formatExact(visit.at, settings.locale, settings.timeZone)}
                    </span>
                  )}
                  {visit.comment && <span className="block">“{visit.comment}”</span>}
                </span>
              ))}
              {chosen.note && <span>{chosen.note}</span>}
              {links.some((link) => link.from === chosen.id && link.label) && (
                <span className="flex flex-col gap-0.5">
                  {links
                    .filter((link) => link.from === chosen.id)
                    .map((link) => (
                      <span key={link.to}>
                        {link.label}: {titleOf(link.to)}
                      </span>
                    ))}
                </span>
              )}
              {renderDetails?.(chosen as Step)}
            </div>
          </PopoverContent>
        )}
      </Popover>
    </section>
  );
}

/** A decision has pointed sides, so it reads as a question without its color. */
function outline(width: number, height: number): string {
  const p = 14;
  return `M${p + 2},1H${width - p - 2}q2,0 3,2L${width - 2},${height / 2 - 2}q1,2 0,4L${width - p + 1},${height - 3}q-1,2 -3,2H${p + 2}q-2,0 -3,-2L2,${height / 2 + 2}q-1,-2 0,-4L${p - 1},3q1,-2 3,-2z`;
}

function Node({
  placed: { step, x, y },
  state,
  meta,
  words,
  button,
}: {
  placed: PlacedStep;
  state: StepState;
  meta: string;
  words: string;
  button: Record<string, unknown>;
}): ReactElement {
  const { width, height } = NODE;
  const decision = step.kind === "decision";
  const round = step.kind === "start" || step.kind === "end";
  const looks = {
    done: "border-process-done-border bg-process-done-background text-process-title",
    current:
      "border-process-current-background bg-process-current-background text-process-current-text",
    ahead:
      "border-process-border bg-process-background text-process-title hover:border-process-border-hover",
    skipped: "border-process-border border-dashed bg-transparent text-process-skipped-text",
    stopped: "border-process-stopped-border bg-process-background text-process-title",
  }[state];
  const shapes = {
    done: "fill-process-done-background stroke-process-done-border",
    current: "fill-process-current-background stroke-process-current-background",
    ahead:
      "fill-process-background stroke-process-border group-hover/step:stroke-process-border-hover",
    skipped: "fill-transparent stroke-process-border [stroke-dasharray:3_3]",
    stopped: "fill-process-background stroke-process-stopped-border",
  }[state];
  const wide = round ? 128 : width;
  const tall = round ? 44 : height;
  return (
    <li
      className="absolute"
      style={{
        left: x + (step.kind === "start" ? width - wide : 0),
        top: y + (height - tall) / 2,
        width: wide,
        height: tall,
      }}
    >
      <button
        {...button}
        className={cn(
          "group/step relative flex size-full cursor-pointer flex-col items-center justify-center px-3 text-center outline-none transition-[background-color,border-color,color] duration-moderate-01",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          round
            ? "rounded-full border"
            : decision
              ? "rounded-process px-5"
              : "rounded-process border",
          decision
            ? state === "current"
              ? "text-process-current-text"
              : state === "skipped"
                ? "text-process-skipped-text"
                : "text-process-title"
            : looks,
          (state === "done" || state === "stopped") && !decision && "border-[1.5px]",
        )}
        {...hint(step.title, { whenCut: true })}
      >
        {decision && (
          <svg aria-hidden="true" width={wide} height={tall} className="absolute inset-0">
            <path
              d={outline(wide, tall)}
              strokeWidth={state === "done" || state === "stopped" ? 1.5 : 1}
              className={cn("transition-[fill,stroke] duration-moderate-01", shapes)}
            />
          </svg>
        )}
        <span className="sr-only">{words}</span>
        <span aria-hidden className="relative flex max-w-full flex-col items-center">
          <span
            className={cn(
              "flex max-w-full items-start gap-1 type-label-01",
              state !== "skipped" && "font-medium",
            )}
          >
            {state === "done" ? (
              <Icon icon={Check} size="sm" weight="bold" className="mt-px shrink-0" />
            ) : state === "stopped" ? (
              <Icon
                icon={Prohibit}
                size="sm"
                weight="bold"
                className="mt-px shrink-0 text-process-stopped-text"
              />
            ) : (
              step.icon && <Icon icon={step.icon} size="sm" className="mt-px shrink-0" />
            )}
            <span className={meta ? "truncate" : "line-clamp-2"}>{step.title}</span>
          </span>
          {meta && !(round && state !== "current") && (
            <span
              className={cn(
                "block max-w-full truncate type-label-01",
                state === "current"
                  ? ""
                  : state === "stopped"
                    ? "text-process-stopped-text"
                    : "text-process-text",
              )}
            >
              {meta}
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

function Mark({ state, step }: { state: StepState; step: ProcessStep }): ReactElement {
  return (
    <span
      aria-hidden
      className={cn(
        "relative z-[1] flex size-6 shrink-0 items-center justify-center border-2 bg-process-background",
        step.kind === "decision"
          ? "scale-[0.8] rotate-45 rounded-[3px]"
          : step.kind === "start" || step.kind === "end"
            ? "rounded-full"
            : "rounded-event",
        state === "done"
          ? "border-process-done-border"
          : state === "current"
            ? "border-process-current-background bg-process-current-background"
            : state === "stopped"
              ? "border-process-stopped-border"
              : "border-process-border",
        state === "skipped" && "border-dashed",
      )}
    >
      <span className={cn("flex", step.kind === "decision" && "-rotate-45")}>
        {state === "done" && (
          <Icon icon={Check} size="sm" weight="bold" className="text-process-title" />
        )}
        {state === "stopped" && (
          <Icon icon={Prohibit} size="sm" weight="bold" className="text-process-stopped-text" />
        )}
        {state === "current" && <span className="size-2 rounded-full bg-process-current-text" />}
      </span>
    </span>
  );
}
