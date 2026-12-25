import {
  Bell,
  CaretDown,
  CaretRight,
  CheckCircle,
  Clock,
  Info,
  MagnifyingGlass,
  type Icon as PhosphorIcon,
  Question,
  Warning,
  WarningCircle,
  XCircle,
} from "@phosphor-icons/react";
import { Icon } from "@vera-ui/react";
import type { ReactElement, ReactNode } from "react";

/**
 * Pieces for the sample screens. They are drafts of patterns we will turn into real
 * components (app shell, side nav, key figures, meter, lozenge, status, data table),
 * written with Vera tokens only. Not part of the library yet.
 */

export type NavItem = { label: string; icon: PhosphorIcon; count?: number; active?: boolean };

export function AppShell({
  product,
  workspace,
  nav,
  reports,
  crumbs,
  children,
}: {
  product: string;
  workspace: string;
  nav: NavItem[];
  reports: NavItem[];
  crumbs: string[];
  children: ReactNode;
}): ReactElement {
  return (
    <div className="flex min-h-[860px] flex-col bg-background text-text-primary">
      <header className="flex h-12 items-center gap-4 bg-gray-975 px-4 text-white dark:border-b dark:border-border-subtle-01">
        <div className="flex w-[216px] items-center gap-2">
          <span aria-hidden="true" className="flex h-4 items-end gap-0.5">
            <span className="h-2 w-[3px] bg-blue-400" />
            <span className="h-3 w-[3px] bg-blue-400" />
            <span className="h-4 w-[3px] bg-blue-400" />
          </span>
          <span className="type-heading-compact-01">Vera</span>
          <span className="type-body-compact-01 text-gray-300">{product}</span>
        </div>
        <label className="flex h-8 w-[380px] items-center gap-2 rounded-control border border-gray-800 bg-gray-950 px-2.5 text-gray-300">
          <Icon icon={MagnifyingGlass} size="sm" />
          <input
            aria-label="Search"
            placeholder="Search or jump to…"
            className="min-w-0 flex-1 bg-transparent type-body-compact-01 text-white outline-none placeholder:text-gray-300"
          />
          <kbd className="rounded-050 border border-gray-800 px-1 type-code-01 text-gray-300">
            Ctrl K
          </kbd>
        </label>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="Help"
            className="flex size-8 items-center justify-center rounded-control text-gray-200 hover:bg-gray-900"
          >
            <Icon icon={Question} size="md" />
          </button>
          <button
            type="button"
            aria-label="Notifications, 3 new"
            className="relative flex size-8 items-center justify-center rounded-control text-gray-200 hover:bg-gray-900"
          >
            <Icon icon={Bell} size="md" />
            <span className="absolute top-0.5 right-0.5 min-w-4 rounded-full bg-red-600 px-1 text-center text-[10px] leading-4 font-semibold text-white">
              3
            </span>
          </button>
          <span
            role="img"
            aria-label="Signed in as Emma"
            className="ml-1.5 flex size-7 items-center justify-center rounded-full bg-blue-100 type-label-01 font-semibold text-blue-800"
          >
            VK
          </span>
        </div>
      </header>
      <div className="flex flex-1">
        <nav
          aria-label="Main"
          className="flex w-layout-nav-width shrink-0 flex-col gap-0.5 border-r border-border-subtle-01 bg-layer-01 px-3 py-4"
        >
          <button
            type="button"
            className="mb-3 flex h-8 items-center justify-between rounded-control border border-border-strong-01 px-2.5 type-body-compact-01 font-medium"
          >
            {workspace}
            <Icon icon={CaretDown} size="sm" />
          </button>
          {nav.map((item) => (
            <NavLink key={item.label} {...item} />
          ))}
          <div className="mt-5 mb-1 px-2.5 type-label-01 text-text-secondary">Reports</div>
          {reports.map((item) => (
            <NavLink key={item.label} {...item} />
          ))}
        </nav>
        <main className="min-w-0 flex-1 px-page-margin py-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 type-body-compact-01 text-text-secondary"
          >
            {crumbs.map((c, i) => (
              <span key={c} className="flex items-center gap-1.5">
                {i > 0 && <Icon icon={CaretRight} size="xs" />}
                {i < crumbs.length - 1 ? (
                  <a href="#top" className="text-link-primary no-underline hover:underline">
                    {c}
                  </a>
                ) : (
                  <span aria-current="page" className="text-text-primary">
                    {c}
                  </span>
                )}
              </span>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-section-gap">{children}</div>
        </main>
      </div>
    </div>
  );
}

function NavLink({ label, icon, count, active }: NavItem): ReactElement {
  return (
    <a
      href="#top"
      aria-current={active ? "page" : undefined}
      className={`flex h-8 items-center gap-2.5 rounded-control px-2.5 type-body-compact-01 no-underline ${
        active
          ? "bg-layer-01-selected font-medium text-link-primary"
          : "text-text-primary hover:bg-layer-01-hover"
      }`}
    >
      <Icon
        icon={icon}
        size="sm"
        className={active ? "text-icon-interactive" : "text-icon-secondary"}
      />
      <span className="flex-1">{label}</span>
      {count !== undefined && (
        <span className="rounded-full bg-layer-01-active px-1.5 type-label-01 text-text-secondary tabular-nums">
          {count}
        </span>
      )}
    </a>
  );
}

export function PageHeader({
  title,
  meta,
  actions,
}: {
  title: string;
  meta: string;
  actions: ReactNode;
}): ReactElement {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h1 className="type-heading-04">{title}</h1>
        <p className="mt-0.5 type-body-compact-01 text-text-secondary">{meta}</p>
      </div>
      <div className="flex gap-2">{actions}</div>
    </div>
  );
}

export function SectionMessage({
  tone,
  title,
  children,
  action,
}: {
  tone: "warning" | "info";
  title: string;
  children: ReactNode;
  action?: ReactNode;
}): ReactElement {
  const styles =
    tone === "warning"
      ? "border-support-warning-border bg-support-warning-bg-subtle"
      : "border-support-info-border bg-support-info-bg-subtle";
  return (
    <section
      aria-label={title}
      className={`flex items-start gap-3 rounded-container border px-4 py-3 ${styles}`}
    >
      <Icon
        icon={tone === "warning" ? Warning : Info}
        size="md"
        weight="fill"
        className={tone === "warning" ? "text-support-warning-icon" : "text-support-info-icon"}
      />
      <div className="flex-1">
        <h2 className="type-heading-compact-01">{title}</h2>
        <p className="mt-0.5 type-body-compact-01 text-text-secondary">{children}</p>
      </div>
      {action}
    </section>
  );
}

/** A solid meter by default; segmented is the opt-in style. */
export function Meter({
  value,
  label,
  tone = "interactive",
  segmented = false,
}: {
  value: number;
  label: string;
  tone?: "interactive" | "warning" | "danger" | "success";
  segmented?: boolean;
}): ReactElement {
  const fill = {
    interactive: "bg-interactive",
    warning: "bg-support-warning-icon",
    danger: "bg-support-danger-bg-bold",
    success: "bg-support-success-bg-bold",
  }[tone];
  const pct = Math.round(value * 100);
  return (
    // biome-ignore lint/a11y/useSemanticElements: a styled div with the meter role; native <meter> cannot draw segments
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="h-1.5 w-full"
    >
      {segmented ? (
        <div className="flex h-full gap-0.5">
          {Array.from({ length: 20 }, (_, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed segments
              key={i}
              className={`flex-1 rounded-[1px] ${i < Math.round(value * 20) ? fill : "bg-skeleton-element"}`}
            />
          ))}
        </div>
      ) : (
        <div className="h-full overflow-hidden rounded-full bg-skeleton-element">
          <div className={`h-full rounded-full ${fill}`} style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

export type Figure = {
  label: string;
  value: string;
  unit?: string;
  note: string;
  meter?: { value: number; tone?: "interactive" | "warning" | "danger" | "success" };
};

export function KeyFigures({
  items,
  segmented,
}: {
  items: Figure[];
  segmented?: boolean;
}): ReactElement {
  return (
    <section
      aria-label="Key figures"
      className="grid grid-cols-4 rounded-container border border-border-subtle-01 bg-layer-01"
    >
      {items.map((f, i) => (
        <div
          key={f.label}
          className={`flex flex-col gap-1 p-inset-xl ${i > 0 ? "border-l border-border-subtle-01" : ""}`}
        >
          <div className="type-label-01 text-text-secondary">{f.label}</div>
          <div className="flex items-baseline gap-1">
            <span className="type-metric-02">{f.value}</span>
            {f.unit && <span className="type-body-compact-01 text-text-secondary">{f.unit}</span>}
          </div>
          {f.meter && (
            <div className="my-1">
              <Meter
                value={f.meter.value}
                tone={f.meter.tone}
                label={f.label}
                segmented={segmented}
              />
            </div>
          )}
          <div className="type-helper-01 text-text-secondary">{f.note}</div>
        </div>
      ))}
    </section>
  );
}

export type Tone = "blue" | "teal" | "purple" | "gray" | "orange" | "magenta" | "green";
const LOZENGE: Record<Tone, string> = {
  blue: "bg-accent-blue-subtle text-accent-blue-text",
  teal: "bg-accent-teal-subtle text-accent-teal-text",
  purple: "bg-accent-purple-subtle text-accent-purple-text",
  gray: "bg-accent-gray-subtle text-accent-gray-text",
  orange: "bg-accent-orange-subtle text-accent-orange-text",
  magenta: "bg-accent-magenta-subtle text-accent-magenta-text",
  green: "bg-accent-green-subtle text-accent-green-text",
};

export function Lozenge({ tone, children }: { tone: Tone; children: ReactNode }): ReactElement {
  return (
    <span
      className={`inline-block rounded-tag px-1.5 type-label-01 font-medium whitespace-nowrap ${LOZENGE[tone]}`}
    >
      {children}
    </span>
  );
}

export type StatusKind = "success" | "warning" | "danger" | "info" | "neutral";
const STATUS: Record<StatusKind, [PhosphorIcon, string]> = {
  success: [CheckCircle, "text-support-success-text"],
  warning: [Clock, "text-support-warning-text"],
  danger: [XCircle, "text-support-danger-text"],
  info: [WarningCircle, "text-support-info-text"],
  neutral: [Clock, "text-text-secondary"],
};

/** Icon plus text, so status never relies on color alone. */
export function Status({
  kind,
  children,
}: {
  kind: StatusKind;
  children: ReactNode;
}): ReactElement {
  const [icon, color] = STATUS[kind];
  return (
    <span
      className={`inline-flex items-center gap-1.5 type-body-compact-01 whitespace-nowrap ${color}`}
    >
      <Icon icon={icon} size="sm" weight="bold" />
      {children}
    </span>
  );
}

export function TableCard({
  title,
  count,
  filters,
  toolbar,
  columns,
  children,
}: {
  title: string;
  count: number;
  filters: string[];
  toolbar?: ReactNode;
  columns: { label: string; align?: "right" }[];
  children: ReactNode;
}): ReactElement {
  return (
    <section
      aria-label={title}
      className="rounded-container border border-border-subtle-01 bg-layer-01"
    >
      <div className="flex items-center gap-3 px-inset-xl pt-inset-lg pb-inset-md">
        <h2 className="type-heading-02">
          {title} <span className="font-normal text-text-secondary tabular-nums">({count})</span>
        </h2>
        <div
          role="tablist"
          aria-label={`Filter ${title}`}
          className="ml-auto flex rounded-control border border-border-subtle-01 bg-layer-02 p-0.5"
        >
          {filters.map((f, i) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={i === 0}
              className={`h-6 rounded-050 px-2 type-body-compact-01 ${
                i === 0
                  ? "bg-layer-01 font-medium shadow-raised"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        {toolbar}
      </div>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-y border-border-subtle-01 bg-layer-02">
            {columns.map((c) => (
              <th
                key={c.label}
                scope="col"
                className={`h-8 px-inset-xl type-label-01 font-medium text-text-secondary ${c.align === "right" ? "text-right" : "text-left"}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="type-body-compact-01">{children}</tbody>
      </table>
    </section>
  );
}

export function Row({
  children,
  selected,
}: {
  children: ReactNode;
  selected?: boolean;
}): ReactElement {
  return (
    <tr
      aria-selected={selected || undefined}
      className={`h-row-default border-b border-border-subtle-01 last:border-b-0 ${
        selected ? "bg-layer-01-selected" : "hover:bg-layer-01-hover"
      }`}
    >
      {children}
    </tr>
  );
}

export function Cell({
  children,
  align,
  sub,
}: {
  children: ReactNode;
  align?: "right";
  sub?: string;
}): ReactElement {
  return (
    <td className={`px-inset-xl ${align === "right" ? "text-right tabular-nums" : ""}`}>
      {children}
      {sub && <div className="type-helper-01 text-text-secondary">{sub}</div>}
    </td>
  );
}
