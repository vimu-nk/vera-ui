import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { CaretRight } from "@phosphor-icons/react";
import {
  type CSSProperties,
  createContext,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { caretMotion, panelMotion } from "../lib/panel";
import { scrollerOf } from "../lib/scroller";
import { useWords } from "../lib/use-words";
import { arrange, goTo, mark } from "./tracker";
import { stackedHeadersWords } from "./words";

/**
 * - `nested`: each header stays until its section ends, with the headers around it above it.
 * - `pile`: headers that have gone by stay on top of each other, like the tabs of a card file.
 * - `ends`: every header is always in view, the ones still to come waiting at the bottom.
 * - `path`: the headers scroll away, and one slim line says where people are.
 */
export type StackMode = "nested" | "pile" | "ends" | "path";

interface Stack {
  mode: StackMode;
  headingLevel: number;
  progress: boolean;
  /** Tells the stack that a section came, went or has a new title. */
  changed: () => void;
  titles: Map<HTMLElement, ReactNode>;
}
const StackContext = createContext<Stack | null>(null);
const DepthContext = createContext(0);

/** Headers deeper than this scroll with their section, so the content keeps its room. */
const DEEPEST = 3;

export interface StackedHeadersProps {
  /** `StackedSection`s, which may hold more of them. */
  children: ReactNode;
  /** How the headers behave while people scroll. @default "nested" */
  mode?: StackMode;
  /** Where the stack comes to rest: the height of a header that is fixed above it. @default 0 */
  top?: number;
  /** Lets the stack scroll by itself inside this height. Without it, the page scrolls. */
  maxHeight?: number | string;
  /** Names the stack, in Title Case. Needed with `maxHeight`, because people can scroll it. */
  label?: string;
  /** Fills a line under the header as people read its section. @default false */
  progress?: boolean;
  /** Of the outermost headers. The ones inside count on from it. @default 2 */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

/**
 * Keeps the headers of a long page in view while people scroll, stacked in the order of the
 * page, so they always know which part they are in and can go back to it. Each header is a
 * button that goes to the start of its section.
 */
export function StackedHeaders({
  children,
  mode = "nested",
  top = 0,
  maxHeight,
  label,
  progress = false,
  headingLevel = 2,
  className,
}: StackedHeadersProps): ReactElement {
  const words = useWords("stackedHeaders", stackedHeadersWords);
  const box = useRef<HTMLDivElement>(null);
  const [path, setPath] = useState<{ header: HTMLElement; title: ReactNode }[]>([]);
  const frame = useRef(0);
  const titles = useRef(new Map<HTMLElement, ReactNode>());

  const update = useCallback(() => {
    frame.current = 0;
    if (!box.current) return;
    const reading = mark(box.current, mode);
    if (mode !== "path") return;
    setPath((old) => {
      const same =
        old.length === reading.length &&
        old.every(
          (each, i) => each.header === reading[i] && each.title === titles.current.get(each.header),
        );
      return same ? old : reading.map((header) => ({ header, title: titles.current.get(header) }));
    });
  }, [mode]);
  const soon = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(update);
  }, [update]);
  const changed = useCallback(() => {
    if (box.current) arrange(box.current);
    soon();
  }, [soon]);

  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    arrange(root);
    update();
    const target = scrollerOf(root) ?? window;
    const sizes = new ResizeObserver(soon);
    sizes.observe(root);
    target.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      sizes.disconnect();
      target.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
    };
  }, [update, soon]);

  const stack = useMemo<Stack>(
    () => ({ mode, headingLevel, progress, changed, titles: titles.current }),
    [mode, headingLevel, progress, changed],
  );

  const inner = (
    <div
      ref={box}
      data-stack={mode}
      style={{ "--stack-top": `${top}px` } as CSSProperties}
      className={cn(
        "relative isolate min-w-0",
        "[--stack-row:2.5rem] [--stack-slot:1.75rem] compact:[--stack-row:2.25rem] compact:[--stack-slot:1.625rem]",
        maxHeight === undefined && className,
      )}
    >
      {mode === "path" && <PathBar path={path} progress={progress} />}
      <StackContext value={stack}>
        <DepthContext value={0}>{children}</DepthContext>
      </StackContext>
    </div>
  );
  if (maxHeight === undefined) return inner;
  return (
    <section
      aria-label={label ? words.scrollable(label) : undefined}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: what scrolls must be reachable by keyboard
      tabIndex={0}
      style={{ maxHeight }}
      className={cn(
        "min-w-0 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
        className,
      )}
    >
      {inner}
    </section>
  );
}

function PathBar({
  path,
  progress,
}: {
  path: { header: HTMLElement; title: ReactNode }[];
  progress: boolean;
}): ReactElement {
  const words = useWords("stackedHeaders", stackedHeadersWords);
  const shown = path.length > 0;
  return (
    // No height of its own, so nothing on the page moves when it comes and goes.
    <div data-stack-bar="" className="sticky top-(--stack-top) z-30 h-0">
      <nav
        aria-label={words.path}
        inert={!shown}
        className={cn(
          "relative flex h-(--stack-row) items-center overflow-hidden border-b border-stack-border-held bg-stack-background-held px-3",
          "transition-[translate,opacity,visibility] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
          !shown && "invisible -translate-y-2 opacity-0",
        )}
      >
        <ol className="m-0 flex min-w-0 list-none items-center p-0">
          {path.map(({ header, title }, i) => {
            const last = i === path.length - 1;
            return (
              <li
                key={header.id}
                className={cn(
                  "flex min-w-0 items-center animate-enter reduced-motion:animate-none",
                  // The part people are in keeps its whole name longest.
                  last ? "shrink" : "shrink-[3]",
                )}
              >
                {i > 0 && (
                  <Icon
                    icon={CaretRight}
                    size={12}
                    weight="bold"
                    className="mx-0.5 shrink-0 text-stack-icon"
                  />
                )}
                <button
                  type="button"
                  onClick={() => goTo(header)}
                  aria-current={last ? "location" : undefined}
                  {...hint(typeof title === "string" ? title : undefined, { whenCut: true })}
                  className={cn(
                    "h-7 min-w-0 cursor-pointer truncate rounded-control px-1.5 type-body-compact-01 outline-none hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                    last ? "font-semibold text-stack-title" : "text-stack-title-passed",
                  )}
                >
                  {title}
                </button>
              </li>
            );
          })}
        </ol>
        {progress && <Progress always />}
      </nav>
    </div>
  );
}

const Progress = ({ always = false }: { always?: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "pointer-events-none absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-(--stack-read,0) bg-stack-progress",
      !always &&
        "opacity-0 transition-opacity duration-fast-02 group-data-[held=top]/stack:group-data-reading/stack:opacity-100",
      always && "bottom-0",
    )}
  />
);

export interface StackedSectionProps {
  /** In Title Case: "Port of New York". One line: the end of a long one shows on hover. */
  title: ReactNode;
  /** A few quiet words after the title, such as a count or a total. */
  note?: ReactNode;
  /** An icon before the title. */
  icon?: ReactNode;
  /** Small buttons at the end of the header. */
  actions?: ReactNode;
  children?: ReactNode;
  /** Lets people fold the section. The header then opens and closes it. @default false */
  collapsible?: boolean;
  /** @default true */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** For links to this section. They stop below the headers that stay above it. */
  id?: string;
  /** Of the content. */
  className?: string;
}

/** One section of `StackedHeaders`: a header, and what belongs to it. */
export function StackedSection({
  title,
  note,
  icon,
  actions,
  children,
  collapsible = false,
  defaultOpen = true,
  open: controlled,
  onOpenChange,
  id,
  className,
}: StackedSectionProps): ReactElement {
  const stack = useContext(StackContext);
  if (!stack) throw new Error("StackedSection must be inside StackedHeaders.");
  const { mode, headingLevel, progress, changed, titles } = stack;
  const depth = useContext(DepthContext);
  const header = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultOpen);
  const open = collapsible ? (controlled ?? own) : true;
  const headingId = useId();
  const Heading = `h${Math.min(6, headingLevel + depth)}` as "h2";

  useEffect(() => {
    const el = header.current;
    if (!el) return;
    titles.set(el, title);
    changed();
    return () => {
      titles.delete(el);
      changed();
    };
  }, [titles, title, changed]);

  // Outermost headers of a pile share the whole stack as their room, so none pushes another out.
  const shares = depth === 0 && (mode === "pile" || mode === "ends");
  const sticks = mode !== "path" && depth < DEEPEST;
  const slot = "min(var(--stack-i, 0), 6) * var(--stack-slot)";
  const rest =
    mode === "nested" || mode === "path"
      ? `calc(var(--stack-top) + ${depth} * var(--stack-row))`
      : `calc(var(--stack-top) + ${slot} + ${depth} * var(--stack-row))`;
  const clear =
    mode === "path"
      ? "calc(var(--stack-top) + var(--stack-row) + 0.5rem)"
      : `calc(${rest} + ${sticks ? "var(--stack-row)" : "0px"} + 0.5rem)`;

  const words = (
    <>
      {collapsible && (
        <span className={cn(caretMotion, "text-stack-icon", open && "rotate-90")}>
          <Icon icon={CaretRight} size={12} weight="bold" />
        </span>
      )}
      {icon && <span className="flex shrink-0 text-stack-icon">{icon}</span>}
      <span className="min-w-0 truncate">{title}</span>
    </>
  );
  const button = cn(
    "flex h-7 max-w-full min-w-0 cursor-pointer items-center gap-2 rounded-control px-1.5 text-start [font:inherit] text-inherit outline-none",
    "hover:bg-stack-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
  );

  return (
    // Its heading names it. A landmark for every section would only bury the ones that matter.
    <div
      className={cn("min-w-0", shares && "contents")}
      style={{ "--stack-clear": clear } as CSSProperties}
    >
      {id && (
        <span id={id} className="block scroll-mt-[calc(var(--stack-clear)-var(--stack-row))]" />
      )}
      <BaseCollapsible.Root
        open={open}
        onOpenChange={(next) => {
          // Folding a section from a header that is held in view: go to where it starts first,
          // or people would land in the middle of a later one.
          const el = header.current;
          if (!next && el?.dataset.held === "top") goTo(el, true);
          setOwn(next);
          onOpenChange?.(next);
        }}
        className={shares ? "contents" : undefined}
      >
        <div
          ref={header}
          id={`${headingId}-header`}
          data-stack-header={depth}
          style={
            {
              top: sticks ? rest : undefined,
              bottom:
                mode === "ends" && shares
                  ? "calc((var(--stack-n, 1) - 1 - var(--stack-i, 0)) * var(--stack-slot))"
                  : undefined,
              zIndex: shares ? "calc(20 + var(--stack-i, 0))" : 15 - depth,
            } as CSSProperties
          }
          className={cn(
            "group/stack relative flex h-(--stack-row) items-start border-b border-stack-border bg-stack-background",
            "transition-[background-color,border-color] duration-fast-02 ease-productive-standard reduced-motion:transition-none",
            "data-[held=bottom]:border-stack-border-held data-[held=bottom]:bg-stack-background-held data-[held=top]:border-stack-border-held data-[held=top]:bg-stack-background-held",
            // The line above shows when the headers overlap. The first one rests against the edge.
            shares &&
              "border-t not-data-[held=top]:not-data-[held=bottom]:border-t-transparent [[data-stack]>div:first-child_&]:border-t-transparent!",
            "[&_*]:scroll-m-0!",
            sticks && "sticky",
          )}
        >
          <div
            style={{ paddingInlineStart: 10 + depth * 16 }}
            className={cn(
              "flex h-full min-w-0 flex-1 items-center gap-2 pe-3",
              "transition-[translate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
              // Into the part of the header that the next one leaves in sight.
              "group-data-tucked/stack:-translate-y-[calc((var(--stack-row)-var(--stack-slot))/2)]",
            )}
          >
            <Heading
              id={headingId}
              className={cn(
                "m-0 min-w-0 text-stack-title transition-colors duration-fast-02",
                depth === 0 ? "type-heading-compact-01" : "type-body-compact-01 font-medium",
                "group-data-passed/stack:text-stack-title-passed",
              )}
            >
              {collapsible ? (
                <BaseCollapsible.Trigger
                  className={button}
                  {...hint(typeof title === "string" ? title : undefined, { whenCut: true })}
                >
                  {words}
                </BaseCollapsible.Trigger>
              ) : (
                <button
                  type="button"
                  onClick={() => header.current && goTo(header.current)}
                  className={button}
                  {...hint(typeof title === "string" ? title : undefined, { whenCut: true })}
                >
                  {words}
                </button>
              )}
            </Heading>
            {note !== undefined && (
              <span className="shrink-0 type-label-01 text-stack-note tabular-nums">{note}</span>
            )}
            {actions && (
              <div className="ms-auto flex shrink-0 items-center gap-1 transition-[opacity,visibility] duration-fast-02 group-data-tucked/stack:invisible group-data-tucked/stack:opacity-0">
                {actions}
              </div>
            )}
          </div>
          {mode !== "path" && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute start-0 top-1.5 bottom-1.5 w-0.75 origin-center scale-y-0 rounded-full bg-stack-marker transition-[scale] duration-moderate-01 ease-productive-standard group-data-reading/stack:scale-y-100 reduced-motion:transition-none"
            />
          )}
          {progress && mode !== "path" && <Progress />}
        </div>
        <div
          className={cn(
            "min-w-0",
            // What the keyboard moves to never ends up under the headers.
            "[&_:is(a,button,input,select,textarea,summary,[tabindex])]:scroll-mt-(--stack-clear)",
            mode === "ends" &&
              "[&_:is(a,button,input,select,textarea,summary,[tabindex])]:scroll-mb-[calc((var(--stack-n,1)-var(--stack-i,0))*var(--stack-slot)+1rem)]",
          )}
        >
          <DepthContext value={depth + 1}>
            {collapsible ? (
              <BaseCollapsible.Panel
                hiddenUntilFound
                className={cn(
                  panelMotion,
                  // Clip, not hidden: a hidden overflow would catch the headers inside it.
                  "h-(--collapsible-panel-height) overflow-clip",
                  className,
                )}
              >
                {children}
              </BaseCollapsible.Panel>
            ) : (
              <div className={className}>{children}</div>
            )}
          </DepthContext>
        </div>
      </BaseCollapsible.Root>
    </div>
  );
}
