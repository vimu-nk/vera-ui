import type { ReactElement } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { EmptyValue, formatValue } from "../formatted-value/formatted-value";
import { useWords } from "../lib/use-words";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../table/table";
import { chartWords } from "./chart.words";
import { buildModel, type ChartDataProps, type ChartModel, exactFormat } from "./model";

export interface ChartTableProps<Row> extends ChartDataProps<Row> {
  /** Scrolls the rows past this height. */
  maxHeight?: number;
  /** A box around it. @default true */
  framed?: boolean;
  className?: string;
}

/**
 * The numbers behind a chart as a table, for reading exact values, copying, and screen readers.
 * A Chart Frame has a Show Table button that swaps a chart for this.
 */
export function ChartTable<Row>({
  maxHeight,
  framed = true,
  className,
  ...props
}: ChartTableProps<Row>): ReactElement {
  const settings = useFormat();
  return (
    <ModelTable
      model={buildModel(props, "ranking", settings)}
      maxHeight={maxHeight}
      framed={framed}
      className={className}
    />
  );
}

export function ModelTable({
  model,
  maxHeight,
  framed = false,
  className,
}: {
  model: ChartModel;
  maxHeight?: number;
  framed?: boolean;
  className?: string;
}): ReactElement {
  const settings = useFormat();
  const words = useWords("chart", chartWords);
  const format = exactFormat(model);
  return (
    <Table
      label={model.label || words.chartData}
      hideLabel
      density="compact"
      framed={framed}
      maxHeight={maxHeight}
      className={className}
    >
      <TableHead>
        <TableRow>
          <TableHeaderCell>{model.xLabel}</TableHeaderCell>
          {model.series.map((series) => (
            <TableHeaderCell key={series.key} align="end">
              {series.name}
            </TableHeaderCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {model.rows.map((row) => (
          <TableRow key={row.id}>
            <TableHeaderCell scope="row">
              {row.label}
              {row.state && (
                <span className="font-normal text-plot-note"> ({words[row.state]})</span>
              )}
            </TableHeaderCell>
            {model.series.map((series) => {
              const value = row.values[series.key];
              const text = row.texts?.[series.key];
              return (
                <TableCell key={series.key} align="end" className="tabular-nums">
                  {text ??
                    (value === null || value === undefined ? (
                      <EmptyValue label={words.noData} />
                    ) : (
                      (series.write?.(value) ?? formatValue(value, format, settings))
                    ))}
                </TableCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** Long charts would be hours of listening, so screen readers get the first hundred rows. */
const MOST_ROWS = 100;

/** The same numbers for screen readers only, under a chart that stands alone. */
export function SpokenTable({ model }: { model: ChartModel }): ReactElement {
  const settings = useFormat();
  const words = useWords("chart", chartWords);
  return (
    // A table is never narrower than its content, so what hides it stands around it.
    <div className="sr-only">
      <table>
        <caption>{model.label ? words.asTable(model.label) : words.chartData}</caption>
        <thead>
          <tr>
            <th scope="col">{model.xLabel}</th>
            {model.series.map((series) => (
              <th key={series.key} scope="col">
                {series.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {model.rows.slice(0, MOST_ROWS).map((row) => (
            <tr key={row.id}>
              <th scope="row">
                {row.label}
                {row.state && ` (${words[row.state]})`}
              </th>
              {model.series.map((series) => {
                const value = row.values[series.key];
                return (
                  <td key={series.key}>
                    {row.texts?.[series.key] ??
                      (value === null || value === undefined
                        ? words.noData
                        : (series.write?.(value) ?? formatValue(value, model.format, settings)))}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
