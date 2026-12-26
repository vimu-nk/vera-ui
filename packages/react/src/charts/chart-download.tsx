import { DownloadSimple, FileCsv, Image as ImageIcon } from "@phosphor-icons/react";
import { type ReactElement, type RefObject, useState } from "react";
import { downloadFile, quoteCell, safeCell } from "../data-table/export";
import { type FormatSettings, useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { formatExact, toDay } from "../lib/time";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../menu/menu";
import { Tooltip } from "../tooltip/tooltip";
import { chartFrameWords, chartWords } from "./chart.words";
import type { ChartModel } from "./model";

/** The numbers of a chart as a CSV file: plain numbers, so a spreadsheet can add them up. */
export function chartToCsv(
  model: ChartModel,
  shared: typeof chartWords,
  words: typeof chartFrameWords,
): string {
  const states = model.rows.some((row) => row.state);
  const head = [
    model.xLabel,
    ...model.series.map((each) => each.name),
    ...(states ? [words.note] : []),
  ];
  const rows = model.rows.map((row) => [
    row.label,
    ...model.series.map((each) => {
      const value = row.values[each.key];
      if (value === null || value === undefined) return "";
      return each.text && each.write ? each.write(value) : String(value);
    }),
    ...(states ? [row.state ? shared[row.state] : ""] : []),
  ]);
  // The first character tells Excel that the file is UTF-8.
  return `\uFEFF${[head, ...rows]
    .map((cells) => cells.map((cell) => quoteCell(safeCell(cell))).join(","))
    .join("\r\n")}\r\n`;
}

/** "Net Pay by Month 2026-12-22", without the characters that file systems refuse. */
export const fileNameOf = (title: string, untitled: string, settings: FormatSettings) =>
  `${title.replace(/[\\/:*?"<>|]+/g, " ").trim() || untitled} ${toDay(Date.now(), settings.timeZone)}`;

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
  const words = useWords("chartFrame", chartFrameWords);
  const shared = useWords("chart", chartWords);
  const [busy, setBusy] = useState(false);
  const name = fileNameOf(title, shared.chart, settings);
  const csvFile = () =>
    new Blob([chartToCsv(model, shared, words)], { type: "text/csv;charset=utf-8" });
  const savePicture = async () => {
    if (!body.current) return;
    setBusy(true);
    try {
      // Only people who ask for a picture load the code that makes one.
      const { pictureOf } = await import("./picture");
      const when = formatExact(Date.now(), settings.locale, settings.timeZone);
      downloadFile(await pictureOf(body.current, { title, footer: when }), `${name}.png`);
      announce(words.pictureSaved);
    } catch {
      // Never leave people with nothing: the numbers always work.
      downloadFile(csvFile(), `${name}.csv`);
      announce(words.noPicture);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Menu>
      <Tooltip content={words.download}>
        <MenuTrigger
          render={
            <IconButton
              icon={DownloadSimple}
              label={words.download}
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
          {words.picture}
        </MenuItem>
        <MenuItem
          icon={<Icon icon={FileCsv} />}
          onClick={() => downloadFile(csvFile(), `${name}.csv`)}
        >
          {words.numbers}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
