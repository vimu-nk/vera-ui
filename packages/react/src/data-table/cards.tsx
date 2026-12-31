import { ArrowsDownUp, CaretDown, CaretRight } from "@phosphor-icons/react";
import { type CSSProperties, type ReactElement, type ReactNode, useState } from "react";
import { Checkbox } from "../checkbox/checkbox";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { caretMotion } from "../lib/panel";
import { useWords } from "../lib/use-words";
import { Skeleton } from "../skeleton/skeleton";
import { DataCell } from "./cells";
import type { AnyTable } from "./context";
import { canEdit, editorOf } from "./edit-values";
import { fullHeader } from "./export";
import { GroupName, STACK } from "./group-row";
import { ruleVars } from "./highlights";
import { meantForRow, type RowApi, type RowEditing } from "./row";
import { RowActions } from "./row-actions";
import { SelectMark } from "./select-mark";
import { TitleCell } from "./title";
import { MarkedValue, paintOf, ToneMark } from "./tone-mark";
import type { DataTableColumn, RowAction } from "./types";
import { typeOf } from "./values";
import { dataTableWords } from "./words";

interface Places<Row> {
  title?: DataTableColumn<Row>;
  status?: DataTableColumn<Row>;
  end?: DataTableColumn<Row>;
  details: DataTableColumn<Row>[];
  more: DataTableColumn<Row>[];
}

/** Which column goes where on a card, from `phone` or a good guess. */
export function placesFor<Row>(columns: readonly DataTableColumn<Row>[]): Places<Row> {
  const said = (place: DataTableColumn<Row>["phone"]) =>
    columns.find((column) => column.phone === place);
  const title = said("title") ?? columns.find((column) => !column.phone);
  const free = (column: DataTableColumn<Row>) => !column.phone && column !== title;
  const status = said("status") ?? columns.find((c) => free(c) && typeOf(c) === "status");
  const end = said("end") ?? columns.find((c) => free(c) && typeOf(c) === "money");
  const rest = columns.filter((column) => ![title, status, end].includes(column));
  const chosen = rest.filter((column) => column.phone === "detail");
  const details = [
    ...chosen,
    ...rest.filter((column) => !column.phone).slice(0, Math.max(0, 3 - chosen.length)),
  ];
  return { title, status, end, details, more: rest.filter((column) => !details.includes(column)) };
}

export interface CardListProps<Row> {
  table: AnyTable;
  label: string;
  query: string;
  nameOf: (row: Row) => string;
  currentId: string | undefined;
  rowHref?: (row: Row) => string | undefined;
  onOpenRow?: (row: Row) => void;
  rowActions?: (row: Row) => readonly RowAction<Row>[];
  renderDetail?: (row: Row) => ReactNode;
  /** What the cards can ask the table to do, the same as its rows. */
  api: RowApi<Row>;
  editing: RowEditing | undefined;
  /** The name that ties radio buttons together, when only one row can be chosen. */
  one: string | undefined;
  /** Rows can be put in order by hand. */
  movable: boolean;
  onToggleGroup: (key: string) => void;
}

/** The same rows on a phone: one card each, with the name, status and amount first. */
export function CardList<Row>({
  table,
  label,
  query,
  nameOf,
  currentId,
  rowHref,
  onOpenRow,
  rowActions,
  renderDetail,
  api,
  editing,
  one,
  movable,
  onToggleGroup,
}: CardListProps<Row>): ReactElement {
  const words = useWords("dataTable", dataTableWords);
  const { selection, noun, lines, current: currentOf } = table;
  const places = placesFor(table.visibleColumns as DataTableColumn<Row>[]);
  return (
    <>
      {table.options.selectable && selection.mode === "many" && (
        <div className="flex h-12 items-center border-b border-table-divider px-4">
          <Checkbox
            label={
              (table.options.paging ?? "pages") === "pages" ? words.selectPage : words.selectList
            }
            checked={selection.page === "all"}
            indeterminate={selection.page === "some"}
            onCheckedChange={(on) => selection.togglePage(on)}
          />
        </div>
      )}
      <ul aria-label={label} className="flex flex-col">
        {lines.map((line) => {
          if (line.kind === "group")
            return (
              <li
                key={line.key}
                style={{ top: `calc(var(--table-top, 0px) + ${line.depth * 45}px)` }}
                className={cn(
                  "border-b border-table-divider bg-table-group-background",
                  line.depth < STACK && "sticky z-2",
                )}
              >
                <button
                  type="button"
                  aria-expanded={line.open}
                  onClick={() => onToggleGroup(line.key)}
                  style={{ paddingInlineStart: 16 + line.depth * 16 }}
                  className="flex min-h-11 w-full min-w-0 cursor-pointer items-center gap-2 pe-4 text-start type-body-compact-01 font-semibold text-table-text outline-none active:bg-table-group-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                >
                  <span
                    className={cn(
                      "shrink-0 text-table-icon",
                      caretMotion,
                      line.open && "rotate-90",
                    )}
                  >
                    <Icon icon={CaretRight} size={14} weight="bold" />
                  </span>
                  <GroupName line={line} table={table} />
                </button>
              </li>
            );
          if (line.kind === "wait")
            return (
              <li
                key={line.key}
                className="border-b border-table-divider py-4 pe-4"
                style={{ paddingInlineStart: 16 + line.depth * 16 }}
              >
                <Skeleton width={160} height={12} />
                <span className="sr-only">{words.loadingInside}</span>
              </li>
            );
          const { id } = line;
          const row = currentOf(line.row) as Row;
          return (
            <Card
              key={line.key}
              row={row}
              base={line.row as Row}
              id={id}
              name={nameOf(row) || noun[0]}
              places={places}
              table={table}
              query={query}
              current={id === currentId}
              href={rowHref?.(line.row)}
              onOpen={onOpenRow}
              actions={rowActions?.(line.row)}
              renderDetail={renderDetail}
              depth={table.nested ? line.depth : 0}
              branch={line.branch}
              unfolded={line.open}
              api={api}
              editing={editing}
              one={one}
              movable={movable}
            />
          );
        })}
      </ul>
    </>
  );
}

/** What a color rule puts behind a value. */
type Painted = { className?: string; style?: CSSProperties };

/** A value on a card, which people can change when its column can be changed. */
type ShowValue<Row> = (column: DataTableColumn<Row>, wrap?: boolean) => ReactElement;

function Facts<Row>({
  columns,
  show,
  marked,
}: {
  columns: readonly DataTableColumn<Row>[];
  show: ShowValue<Row>;
  marked: (column: DataTableColumn<Row>) => Painted | undefined;
}) {
  return (
    <dl className="grid grid-cols-[minmax(6rem,auto)_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5">
      {columns.map((column) => (
        <div key={column.id} className="contents">
          <dt className="type-label-01 text-table-text-muted">{fullHeader(column)}</dt>
          <dd className="m-0 flex min-w-0 flex-col items-end text-end">
            <span
              style={marked(column)?.style}
              className={cn(
                "flex max-w-full min-w-0 items-center gap-1.5",
                marked(column)?.className,
              )}
            >
              {show(column, true)}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Card<Row>({
  row,
  base,
  id,
  name,
  places: { title, status, end, details, more },
  table,
  query,
  current,
  href,
  onOpen,
  actions,
  renderDetail,
  depth,
  branch,
  unfolded,
  api,
  editing,
  one,
  movable,
}: {
  /** With the changes people have made to it. */
  row: Row;
  base: Row;
  id: string;
  name: string;
  places: Places<Row>;
  table: AnyTable;
  query: string;
  current: boolean;
  href?: string;
  onOpen?: (row: Row) => void;
  actions?: readonly RowAction<Row>[];
  renderDetail?: (row: Row) => ReactNode;
  depth: number;
  branch: boolean;
  unfolded: boolean;
  api: RowApi<Row>;
  editing: RowEditing | undefined;
  one: string | undefined;
  movable: boolean;
}): ReactElement {
  const words = useWords("dataTable", dataTableWords);
  const [open, setOpen] = useState(false);
  const { selection } = table;
  const selected = selection.has(id);
  const extra = more.length > 0 || Boolean(renderDetail);
  const why = table.highlight?.(row);
  const active = table.options.editing?.active;
  const show: ShowValue<Row> = (column, wrap) => {
    const mark = why?.cells?.[column.id];
    const here = active?.id === id && active.column === column.id;
    const value =
      editing && editorOf(column) !== null ? (
        <span className="flex min-w-0 flex-col items-end">
          <editing.Cell
            column={column}
            row={row}
            id={id}
            name={name}
            draft={table.options.editing?.drafts.get(id)?.get(column.id)}
            editing={here}
            typed={here ? active.text : undefined}
            can={canEdit(column, base)}
            grid={false}
            query={query}
            wrap={wrap ?? false}
            api={api}
          />
        </span>
      ) : (
        <DataCell column={column} row={row} query={query} wrap={wrap} />
      );
    return mark ? (
      <MarkedValue cell={mark} align="end">
        {value}
      </MarkedValue>
    ) : (
      value
    );
  };
  const marked = (column: DataTableColumn<Row>): Painted | undefined => {
    const mark = why?.cells?.[column.id];
    if (!mark) return undefined;
    const { className, style } = paintOf(mark);
    // A colored value gets some room around it, and a bar gets room below.
    return {
      style,
      className: cn(
        "relative",
        className && "rounded-control px-1.5 py-0.5",
        mark.bar && "min-w-28 justify-end px-3 pb-2",
        className,
      ),
    };
  };
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the title does the same
    <li
      data-row={id}
      data-current-row={current || undefined}
      aria-current={current || undefined}
      data-selected={selected || undefined}
      onClick={onOpen ? (event) => meantForRow(event) && onOpen(base) : undefined}
      style={{
        ...(why?.row && ruleVars(why.row.tone)),
        ...(depth > 0 && { paddingInlineStart: 16 + depth * 16 }),
      }}
      className={cn(
        "relative flex gap-3 border-b border-table-divider px-4 py-3 type-body-compact-01 text-table-text last:border-b-0",
        why?.row ? "bg-(--rule)" : "bg-table-row-background",
        "active:bg-table-row-background-hover data-selected:bg-table-row-background-selected",
        table.fresh.has(id) && "animate-flash reduced-motion:animate-none",
      )}
    >
      {why?.row && (
        <span aria-hidden="true" className="absolute inset-y-0 start-0 w-1 bg-(--rule-mark)" />
      )}
      {table.options.selectable && (
        <SelectMark
          one={one !== undefined}
          group={one ?? ""}
          label={words.selectRow(name)}
          checked={selected}
          some={selection.some(id)}
          disabled={!selection.can(base)}
          onChange={(on) => selection.toggle(id, on)}
          className="mt-[calc((1lh-1rem)/2)]"
        />
      )}
      {branch && (
        <button
          type="button"
          aria-expanded={unfolded}
          aria-label={words.rowsInside(name)}
          onClick={() => api.unfold(id)}
          className="-mx-1.5 -my-1 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-control text-table-icon outline-none focus-visible:outline-2 focus-visible:outline-focus"
        >
          <span className={cn(caretMotion, unfolded && "rotate-90")}>
            <Icon icon={CaretRight} size={14} weight="bold" />
          </span>
        </button>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col items-start gap-1.5 font-semibold">
            {title && (
              <TitleCell
                column={title}
                row={row}
                query={query}
                wrap
                href={href}
                onOpen={onOpen && (() => onOpen(base))}
              />
            )}
            {why?.row && (
              // There is room to say why, so nobody has to guess what a color means.
              <span className="flex items-center gap-1 type-label-01 font-normal">
                <span aria-hidden="true">
                  <ToneMark highlight={{ ...why.row, label: "" }} />
                </span>
                {why.row.label}
              </span>
            )}
            {status && <span className="flex items-center gap-1.5">{show(status)}</span>}
          </div>
          <div className="flex shrink-0 items-start gap-1">
            {end && (
              <span
                style={marked(end)?.style}
                className={cn("flex items-center gap-1.5 font-semibold", marked(end)?.className)}
              >
                {show(end)}
              </span>
            )}
            {movable && (
              <button
                type="button"
                data-move=""
                aria-label={words.moveRow(name)}
                aria-haspopup="menu"
                onClick={(event) => api.moveMenu?.(event.currentTarget, id)}
                className="-my-1 flex size-8 cursor-pointer items-center justify-center rounded-control text-table-icon outline-none focus-visible:outline-2 focus-visible:outline-focus"
              >
                <Icon icon={ArrowsDownUp} size="sm" />
              </button>
            )}
            {actions && (
              <RowActions
                row={base}
                name={name}
                actions={actions}
                menuOnly
                className="-my-1 -me-1.5"
              />
            )}
          </div>
        </div>
        {details.length > 0 && <Facts columns={details} show={show} marked={marked} />}
        {open && (
          <div className="flex flex-col gap-3 animate-enter reduced-motion:animate-none">
            {more.length > 0 && <Facts columns={more} show={show} marked={marked} />}
            {renderDetail?.(base)}
          </div>
        )}
        {extra && (
          <button
            type="button"
            aria-expanded={open}
            aria-label={(open ? words.showLessOf : words.showMoreOf)(name)}
            onClick={() => setOpen(!open)}
            className="-mx-1 flex h-7 cursor-pointer items-center gap-1 self-start rounded-control px-1 type-label-01 font-medium text-table-text-muted outline-none focus-visible:outline-2 focus-visible:outline-focus"
          >
            {open ? words.showLess : words.showMore}
            <span
              className={cn(
                "flex transition-[rotate] duration-moderate-01 reduced-motion:transition-none",
                open && "rotate-180",
              )}
            >
              <Icon icon={CaretDown} size={12} weight="bold" />
            </span>
          </button>
        )}
      </div>
    </li>
  );
}
