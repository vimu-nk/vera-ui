import { DotsThree } from "@phosphor-icons/react";
import {
  type ReactElement,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Icon, type IconComponent } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { NavAnchor } from "../lib/nav-link";
import { useOverflow } from "../lib/overflow";
import { usePassed } from "../lib/scroller";
import { useWords } from "../lib/use-words";
import { Menu, MenuContent, MenuItem, MenuLinkItem, MenuTrigger } from "../menu/menu";
import { PageContext } from "../page/page";
import { pageHeaderWords } from "./words";

export interface PageAction {
  id: string;
  /** Title Case, starting with a verb: "Edit Employee". */
  label: string;
  icon?: IconComponent;
  onClick?: () => void;
  /** Goes to a page instead. */
  href?: string;
  /** Red, for delete and other actions that cannot be undone. */
  tone?: "default" | "danger";
  disabled?: boolean;
  /** Shows a spinner while it runs. */
  loading?: boolean;
  /** Always in the More menu, even when there is room. */
  menuOnly?: boolean;
}

export interface PageFact {
  /** Two or three words, in Title Case: "Due Date". */
  label: string;
  value: ReactNode;
}

export interface PageHeaderProps {
  /** What this page is, in Title Case: a record's name, or "Employees". */
  title: string;
  /** Right after the title, and always in view: a Lozenge or a Status Indicator. */
  status?: ReactNode;
  /** A sentence under the title. */
  description?: ReactNode;
  /** Above the title: Breadcrumbs. */
  breadcrumbs?: ReactNode;
  /** Beside the breadcrumbs, at the end: a Record Pager. */
  pager?: ReactNode;
  /** Before the title: an Avatar or an icon, up to 40px. */
  media?: ReactNode;
  /** The one thing people come here to do. It never folds away. */
  action?: PageAction;
  /** The others, most used first. Those that do not fit go into a More menu. */
  actions?: readonly PageAction[];
  /** Three to six facts people look for first, such as an owner, a date and a total. */
  facts?: readonly PageFact[];
  /** Tab Navigation, or anything else that belongs to the whole page. It stays in view too. */
  tabs?: ReactNode;
  /** Keeps the title, status, actions and tabs in view while people scroll. @default true */
  sticky?: boolean;
  className?: string;
}

/** The height of the slim line. */
const SLIM = 48;

/**
 * The top of a page: what it is, how it is doing, and what people can do with it. When they
 * scroll, the same title, status and actions settle into one slim line, so nothing is swapped
 * for a second bar, and the page below never jumps.
 */
export function PageHeader({
  title,
  status,
  description,
  breadcrumbs,
  pager,
  media,
  action,
  actions = [],
  facts,
  tabs,
  sticky = true,
  className,
}: PageHeaderProps): ReactElement {
  const page = useContext(PageContext);
  const row = useRef<HTMLDivElement>(null);
  const tabRow = useRef<HTMLDivElement>(null);
  const tall = useRef(SLIM);
  const [marker, passed] = usePassed<HTMLSpanElement>("top", useShellTop(row));
  const held = sticky && passed;
  const [lost, setLost] = useState(0);

  // A long title takes two lines and the slim bar one. The room it gives up stays on the page, so
  // what people are reading does not move, and the bar cannot flicker near the top.
  useLayoutEffect(() => {
    const el = row.current;
    if (!el || held) return;
    const read = () => {
      tall.current = el.offsetHeight;
      setLost(Math.max(0, tall.current - SLIM));
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, [held]);

  const setHeld = page?.setHeld;
  const hasTabs = Boolean(tabs);
  useLayoutEffect(() => {
    if (!setHeld || !sticky) return;
    setHeld(SLIM + (hasTabs ? (tabRow.current?.offsetHeight ?? 0) : 0));
    return () => setHeld(0);
  }, [setHeld, sticky, hasTabs]);

  const inner = "mx-auto w-full max-w-(--page-max,none)";
  const bleed =
    "-ms-(--page-gutter,0px) -me-(--page-gutter-end,0px) ps-(--page-gutter,0px) pe-(--page-gutter-end,0px)";

  return (
    // Its rows belong to the page itself, so they can stay in view for as long as the page does.
    <header className={cn("contents", className)}>
      {breadcrumbs || pager ? (
        <div className={cn(inner, "flex min-h-11 items-center gap-3 pt-3")}>
          <div className="min-w-0 flex-1">{breadcrumbs}</div>
          {pager}
        </div>
      ) : (
        <div className="h-5 shrink-0" />
      )}
      <span ref={marker} aria-hidden="true" className="-mb-px block h-px w-px shrink-0" />
      <div
        ref={row}
        data-held={held || undefined}
        style={{ marginBottom: held ? lost : undefined }}
        className={cn(
          bleed,
          "group/head shrink-0 border-b border-transparent bg-page-header-background",
          sticky && "sticky top-(--vera-shell-top,0px) z-(--vera-z-sticky)",
          "transition-[border-color] duration-fast-02",
          !tabs && "data-held:border-page-header-border-held",
        )}
      >
        <div
          className={cn(
            inner,
            "flex items-center gap-x-3",
            held ? "h-[47px]" : "min-h-[47px] py-1",
          )}
        >
          {media && (
            <div className="flex shrink-0 transition-[scale] duration-moderate-01 ease-productive-standard group-data-held/head:scale-75 reduced-motion:transition-none">
              {media}
            </div>
          )}
          {/* The status follows the last word of a long title, and stays beside a cut one. */}
          <div className={cn("min-w-0 shrink", held ? "flex items-center" : "text-balance")}>
            <h1
              {...hint(title, { whenCut: true })}
              className={cn(
                "m-0 text-page-header-title",
                status && "me-3",
                "transition-[font-size,line-height,letter-spacing] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
                held
                  ? "min-w-0 truncate type-heading-compact-02"
                  : "inline type-heading-04 max-md:type-heading-03",
              )}
            >
              {title}
            </h1>
            {status && (
              <span className="inline-flex shrink-0 items-center align-[0.15em]">{status}</span>
            )}
          </div>
          <Actions action={action} actions={actions} title={title} />
        </div>
      </div>
      {description && (
        <div
          className={cn(
            inner,
            "max-w-[min(var(--page-max,100%),45rem)] pt-0.5 type-body-01 text-page-header-description",
            "ms-[max(0px,calc((100%-var(--page-max,100%))/2))]",
          )}
        >
          {description}
        </div>
      )}
      {facts && facts.length > 0 && <Facts facts={facts} className={inner} />}
      {tabs && (
        <div
          ref={tabRow}
          className={cn(
            bleed,
            "mt-2 shrink-0 bg-page-header-background",
            sticky &&
              "sticky top-[calc(var(--vera-shell-top,0px)+3rem)] z-(--vera-z-sticky) max-md:overflow-x-clip",
          )}
        >
          <div className={inner}>{tabs}</div>
        </div>
      )}
    </header>
  );
}

/** How much an App Header takes at the top on phones, where the whole page scrolls. */
function useShellTop(ref: { current: HTMLElement | null }): number {
  const [top, setTop] = useState(0);
  useLayoutEffect(() => {
    const read = () => {
      if (ref.current) setTop(Number.parseFloat(getComputedStyle(ref.current).top) || 0);
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [ref]);
  return top;
}

function Facts({ facts, className }: { facts: readonly PageFact[]; className: string }) {
  return (
    <dl
      className={cn(className, "mt-3 mb-0 flex flex-wrap gap-y-3 max-md:grid max-md:grid-cols-2")}
    >
      {facts.map((fact) => (
        <div
          key={fact.label}
          className={cn(
            "min-w-0 md:border-page-header-fact-divider md:not-last:me-6 md:not-last:border-e md:not-last:pe-6",
            "max-md:pe-4",
          )}
        >
          <dt className="type-label-01 text-page-header-fact-label">{fact.label}</dt>
          <dd className="m-0 mt-0.5 flex min-h-5 items-center type-body-compact-01 font-medium text-page-header-fact-value tabular-nums">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Actions({
  action,
  actions,
  title,
}: {
  action?: PageAction;
  actions: readonly PageAction[];
  title: string;
}) {
  const words = useWords("pageHeader", pageHeaderWords);
  const row = actions.filter((each) => !each.menuOnly);
  const always = actions.filter((each) => each.menuOnly);
  const signature = row.map((each) => each.label).join("|");
  // Something always in the menu counts as one more that never fits, so More keeps its room.
  const count = row.length + (always.length > 0 ? 1 : 0);
  const { frame, ruler, visible } = useOverflow(count, -1, `${signature}|${always.length}`);
  if (!action && actions.length === 0) return null;
  const shown = row.filter((_, i) => visible.includes(i));
  const folded = [...row.filter((_, i) => !visible.includes(i)), ...always];

  return (
    <>
      {actions.length > 0 ? (
        <div ref={frame} className="relative flex min-w-8 flex-1 basis-0 justify-end gap-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-0 overflow-hidden"
          >
            <div ref={ruler} inert className="invisible flex w-max gap-2">
              {row.map((each) => (
                <Button key={each.id} data-ruler-item="" tabIndex={-1} variant="secondary">
                  {each.icon && <Icon icon={each.icon} />}
                  {each.label}
                </Button>
              ))}
              {always.length > 0 && <span data-ruler-item="" className="w-[9999px]" />}
              <span data-ruler-more="" className="w-control-md" />
            </div>
          </div>
          {shown.map((each) => (
            <ActionButton
              key={each.id}
              action={each}
              variant={each.tone === "danger" ? "danger-quiet" : "secondary"}
            />
          ))}
          {folded.length > 0 && (
            <Menu>
              <MenuTrigger
                render={
                  <IconButton
                    icon={DotsThree}
                    iconWeight="bold"
                    label={words.moreActionsFor(title)}
                    tooltip={words.moreActions}
                    tooltipSide="bottom"
                    variant="secondary"
                  />
                }
              />
              <MenuContent align="end">
                {folded.map((each) =>
                  each.href ? (
                    <MenuLinkItem
                      key={each.id}
                      render={<NavAnchor />}
                      href={each.href}
                      closeOnClick
                      icon={each.icon && <Icon icon={each.icon} />}
                    >
                      {each.label}
                    </MenuLinkItem>
                  ) : (
                    <MenuItem
                      key={each.id}
                      icon={each.icon && <Icon icon={each.icon} />}
                      tone={each.tone}
                      disabled={each.disabled || each.loading}
                      onClick={each.onClick}
                    >
                      {each.label}
                    </MenuItem>
                  ),
                )}
              </MenuContent>
            </Menu>
          )}
        </div>
      ) : (
        <span className="flex-1" />
      )}
      {action && (
        <ActionButton action={action} variant={action.tone === "danger" ? "danger" : "primary"} />
      )}
    </>
  );
}

const ActionButton = ({
  action,
  variant,
}: {
  action: PageAction;
  variant: "primary" | "secondary" | "danger" | "danger-quiet";
}) => (
  <Button
    variant={variant}
    href={action.href}
    onClick={action.onClick}
    disabled={action.disabled}
    loading={action.loading}
    startIcon={action.icon && <Icon icon={action.icon} />}
  >
    {/* The slim line on a phone keeps the icon, so the title has room. */}
    <span className={action.icon && "max-md:group-data-held/head:sr-only"}>{action.label}</span>
  </Button>
);
