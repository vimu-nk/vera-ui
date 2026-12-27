import { ClipboardText, DownloadSimple } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useContext, useState } from "react";
import { SaidIcon, useSaid } from "../copy-button/copy-button";
import { copyButtonWords } from "../copy-button/words";
import { Icon } from "../icon/icon";
import { useCount } from "../lib/count";
import { toDay } from "../lib/time";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator } from "../menu/menu";
import { MenuButton, type MenuButtonProps } from "../menu-button/menu-button";
import { Tooltip } from "../tooltip/tooltip";
import { type AnyTable, CopiedContext, countOf, useTableContext } from "./context";
import { copyCells, downloadText, isExportable, toCells, toCsv } from "./export";
import { dataTableWords, exportWords } from "./words";

export interface ExportRequest {
  /** `selected` rows, the `view` as filtered and sorted, or `all` rows and columns. */
  scope: "selected" | "view" | "all";
  /** The chosen rows' ids, for `selected`. */
  ids: readonly string[];
}

export interface ExportMenuProps extends Pick<MenuButtonProps, "variant" | "size" | "align"> {
  /** Without the ending; today's date is added: "invoices". @default the table's noun */
  fileName?: string;
  /**
   * Makes the file on your server instead, for data the browser does not hold. Return a promise
   * to show that it is working.
   */
  onExport?: (request: ExportRequest) => void | Promise<void>;
  /** More ways to export, as MenuItems: a PDF, an accounting system. */
  children?: ReactNode;
  table?: AnyTable;
}

/**
 * Takes rows out as a CSV file, or copies them to paste into a spreadsheet. Numbers stay
 * numbers, the header names currencies and time zones, and sensitive columns are left out.
 */
export function ExportMenu({
  fileName,
  onExport,
  children,
  table: given,
  variant = "ghost",
  size,
  align = "end",
}: ExportMenuProps): ReactElement {
  const write = useCount();
  const table = useTableContext(given, "ExportMenu");
  const words = useWords("export", exportWords);
  const { cannotCopy, rowsCopied } = useWords("dataTable", dataTableWords);
  const { failed } = useWords("copyButton", copyButtonWords);
  const flash = useContext(CopiedContext);
  const [said, say] = useSaid();
  const [busy, setBusy] = useState(false);
  const { selection, matchedCount, matchedRows, noun, settings, filtered } = table;
  const { server, rows } = table.options;
  // The server knows rows the browser has never seen.
  const remote = Boolean(server);
  const left = table.columns.filter((column) => !isExportable(column));
  const n = (count: number | undefined) => (count === undefined ? "" : ` (${write(count)})`);
  const pick = (scope: ExportRequest["scope"]) =>
    scope === "selected"
      ? { columns: table.visibleColumns, rows: selection.rows }
      : scope === "view"
        ? { columns: table.visibleColumns, rows: matchedRows }
        : { columns: table.columns, rows };

  const save = async (scope: ExportRequest["scope"]) => {
    if (onExport) {
      setBusy(true);
      try {
        await onExport({ scope, ids: selection.ids });
      } finally {
        setBusy(false);
      }
      return;
    }
    const { columns, rows: chosen } = pick(scope);
    const day = toDay(Date.now(), settings.timeZone);
    const name = `${fileName ?? noun[1].replaceAll(" ", "-")}-${day}.csv`;
    downloadText(toCsv(columns, chosen, settings), name);
    announce(words.downloaded(name));
  };
  const copy = async () => {
    const { columns, rows: chosen } = pick(selection.count > 0 ? "selected" : "view");
    const fine = await copyCells(toCells(columns, chosen, settings));
    announce(fine ? words.copied(write(chosen.length)) : cannotCopy);
    // The menu has closed, so its button says how it went.
    say(fine, fine ? rowsCopied(countOf(chosen.length, noun, settings.locale)) : failed);
    if (fine) flash(chosen.map(table.rowId));
  };
  const local = !remote || Boolean(onExport);

  return (
    <Tooltip content={said.words} open={said.on}>
      <MenuButton
        label={words.label}
        variant={variant}
        size={size}
        align={align}
        loading={busy}
        startIcon={<SaidIcon said={said} icon={DownloadSimple} />}
      >
        <MenuGroup>
          <MenuGroupLabel>{words.file}</MenuGroupLabel>
          {selection.count > 0 && (
            <MenuItem onClick={() => save("selected")}>
              {words.selected}
              {n(selection.count)}
            </MenuItem>
          )}
          <MenuItem onClick={() => save("view")}>
            {local ? words.thisView : words.thisPage}
            {n(local ? matchedCount : matchedRows.length)}
          </MenuItem>
          {local && (filtered || table.view.hidden.length > 0) && (
            <MenuItem onClick={() => save("all")}>
              {words.everything}
              {n(remote ? undefined : rows.length)}
            </MenuItem>
          )}
        </MenuGroup>
        {(!remote || selection.rows.length > 0) && (
          <>
            <MenuSeparator />
            <MenuItem icon={<Icon icon={ClipboardText} />} onClick={copy}>
              {selection.count > 0 ? words.copySelected : words.copyView}
            </MenuItem>
          </>
        )}
        {children && (
          <>
            <MenuSeparator />
            {children}
          </>
        )}
        {left.length > 0 && (
          <p className="max-w-64 px-2 pt-2 pb-1 type-helper-01 text-menu-group-label">
            {words.leftOut(left.length, left.map((column) => column.header).join(", "))}
          </p>
        )}
      </MenuButton>
    </Tooltip>
  );
}
