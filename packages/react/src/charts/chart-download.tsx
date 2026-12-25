import { DownloadSimple, FileCsv, Image as ImageIcon } from "@phosphor-icons/react";
import { type ReactElement, type RefObject, useState } from "react";
import { downloadFile, quoteCell, safeCell } from "../data-table/export";
import { type FormatSettings, useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { formatExact, toDay } from "../lib/time";
import { announce } from "../live-announcer/live-announcer";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../menu/menu";
import { Tooltip } from "../tooltip/tooltip";
import { STATE_NAMES } from "./chart-table";
import type { ChartModel } from "./model";

/** The numbers of a chart as a CSV file: plain numbers, so a spreadsheet can add them up. */
export function chartToCsv(model: ChartModel): string {
  const states = model.rows.some((row) => row.state);
  const head = [
    model.xLabel,
    ...model.series.map((each) => each.name),
    ...(states ? ["Note"] : []),
  ];
  const rows = model.rows.map((row) => [
    row.label,
    ...model.series.map((each) => {
      const value = row.values[each.key];
      if (value === null || value === undefined) return "";
      return each.text && each.write ? each.write(value) : String(value);
    }),
    ...(states ? [row.state ? STATE_NAMES[row.state] : ""] : []),
  ]);
  // The first character tells Excel that the file is UTF-8.
  return `\uFEFF${[head, ...rows]
    .map((cells) => cells.map((cell) => quoteCell(safeCell(cell))).join(","))
    .join("\r\n")}\r\n`;
}

/** "Net Pay by Month 2026-12-22", without the characters that file systems refuse. */
export const fileNameOf = (title: string, settings: FormatSettings) =>
  `${title.replace(/[\\/:*?"<>|]+/g, " ").trim() || "Chart"} ${toDay(Date.now(), settings.timeZone)}`;

/** The Download button of a Chart Frame. */
export function ChartDownload({
  title,
  model,
  body,
}: {
  title: string;
  model: ChartModel;
  body: RefObject<HTMLElement | null>;
}): ReactElement {
  const settings = useFormat();
  const [busy, setBusy] = useState(false);
  const name = fileNameOf(title, settings);
  const savePicture = async () => {
    if (!body.current) return;
    setBusy(true);
    try {
      // Only people who ask for a picture load the code that makes one.
      const { pictureOf } = await import("./picture");
      const when = formatExact(Date.now(), settings.locale, settings.timeZone);
      downloadFile(await pictureOf(body.current, { title, footer: when }), `${name}.png`);
      announce("Picture downloaded.");
    } catch {
      // Never leave people with nothing: the numbers always work.
      downloadFile(csvFile(model), `${name}.csv`);
      announce("This browser couldn't make a picture, so the numbers were downloaded instead.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Menu>
      <Tooltip content="Download">
        <MenuTrigger
          render={
            <IconButton
              icon={DownloadSimple}
              label="Download"
              tooltip={false}
              variant="ghost"
              size="sm"
              loading={busy}
            />
          }
        />
      </Tooltip>
      <MenuContent align="end">
        <MenuItem icon={<Icon icon={ImageIcon} />} onClick={savePicture}>
          Picture (PNG)
        </MenuItem>
        <MenuItem
          icon={<Icon icon={FileCsv} />}
          onClick={() => downloadFile(csvFile(model), `${name}.csv`)}
        >
          Numbers (CSV)
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

const csvFile = (model: ChartModel) =>
  new Blob([chartToCsv(model)], { type: "text/csv;charset=utf-8" });
