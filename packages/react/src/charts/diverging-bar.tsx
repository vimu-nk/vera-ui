import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { appear, appears } from "./appear";
import { readValues } from "./axis";
import { chartWords, divergingBarWords } from "./chart.words";
import { ChartKey } from "./chart-key";
import { type ChartColor, chartColor } from "./colors";
import { Drawing, type DrawnChartProps, useDrawn } from "./drawing";
import {
  ChipBar,
  Field,
  type FieldDirection,
  FieldValue,
  fieldChip,
  Hit,
  roundScale,
  useDirection,
} from "./field";
import { drawnModel } from "./model";
import { writers } from "./words";

/** One answer on a scale from one side to the other. */
export interface DivergingAnswer {
  /** The field in `values` with its share. */
  key: string;
  /** In Title Case: "Strongly Agree". */
  name: string;
  /** Which way it leans. A `middle` one is split over the center line. */
  side: "below" | "middle" | "above";
  /** For the ones furthest out. @default the first and last on each side */
  strong?: boolean;
}

export interface DivergingBarProps extends DrawnChartProps {
  /**
   * One row for each name. With `value`, one bar above or below the middle. With `values`, a share
   * for each of the `answers`, as in a survey.
   */
  items: readonly {
    label: string;
    value?: number;
    values?: Readonly<Record<string, number>>;
  }[];
  /** For a survey, from one end to the other. */
  answers?: readonly DivergingAnswer[];
  /** What the two sides mean. @default ["Below", "Above"] */
  sides?: readonly [below: string, above: string];
  /** Where the middle is: a plan, or last year. @default 0 */
  middle?: number;
  /** Which side is good news, colored green and red instead of blue and orange. */
  goodWhen?: "above" | "below";
  /** The order of the rows. @default "given" */
  sort?: "given" | "highest" | "lowest";
  /** @default "rows" */
  direction?: FieldDirection;
  /** @default "solid" */
  bars?: "chips" | "solid";
  /** Of the columns. @default 280 */
  height?: number;
  onSelect?: (label: string) => void;
}

const step = (n: number) => `var(--vera-color-chart-diverging-0${n})`;

/** Above and below a middle line: surplus and shortage, over and under budget, survey answers. */
export function DivergingBar(props: DivergingBarProps): ReactElement {
  return props.answers ? <Survey {...props} answers={props.answers} /> : <Single {...props} />;
}

function Single({
  label,
  items: given,
  sides: givenSides,
  middle = 0,
  goodWhen,
  sort = "given",
  format = {},
  direction = "rows",
  bars = "solid",
  height = 280,
  onSelect,
  className,
}: DivergingBarProps): ReactElement {
  const words = useWords("divergingBar", divergingBarWords);
  const shared = useWords("chart", chartWords);
  const sides = givenSides ?? ([words.below, words.above] as const);
  const items = given.map((item) => ({ label: item.label, gap: (item.value ?? 0) - middle }));
  if (sort !== "given") items.sort((a, b) => (sort === "highest" ? b.gap - a.gap : a.gap - b.gap));
  const { model, scope, settings } = useDrawn((s) => {
    const { short, signed } = writers(format, s);
    const under = items.filter((item) => item.gap < 0);
    const over = items.filter((item) => item.gap > 0);
    const far = items.reduce<(typeof items)[number] | undefined>(
      (a, b) => (!a || Math.abs(b.gap) > Math.abs(a.gap) ? b : a),
      undefined,
    );
    return drawnModel(
      {
        label,
        series: [{ key: "gap", name: words.either(sides[0], sides[1]), write: signed }],
        rows: items.map((item) => ({
          id: item.label,
          label: item.label,
          values: { gap: item.gap },
        })),
        format,
        takeaway: far
          ? `${words.counts(over.length, sides[1], under.length, sides[0])} ${words.furthest(far.label, short(Math.abs(far.gap)), sides[far.gap < 0 ? 0 : 1])}`
          : null,
      },
      s,
    );
  });
  const { signed } = writers(format, settings);
  const values = items.map((item) => item.gap);
  const { tick, caption } = readValues(values, format, settings);
  const unit = fieldChip(values);
  const { domain, ticks } = roundScale(values, 5, bars === "chips" ? unit : undefined);
  const slots = items.map((item) => ({ id: item.label, label: item.label }));
  const { box, rows } = useDirection(direction, slots);
  const colors = goodWhen
    ? goodWhen === "above"
      ? (["danger", "success"] as const)
      : (["success", "danger"] as const)
    : ([2, 1] as const satisfies readonly ChartColor[]);
  // Room for the numbers that stand past the ends of the longest bars.
  const pad = (domain[1] - domain[0]) * (rows ? 0.11 : 0.07);
  const wide = [domain[0] < 0 ? domain[0] - pad : 0, domain[1] > 0 ? domain[1] + pad : 0] as const;

  return (
    <div ref={box} className={cn("min-w-0", className)}>
      <Drawing
        model={model}
        scope={scope}
        onSelect={onSelect}
        header={
          <ChartKey
            items={[
              { key: "below", name: sides[0], color: colors[0] },
              { key: "above", name: sides[1], color: colors[1] },
            ]}
            label={words.sides}
          />
        }
        marks={items.map((item) => ({
          id: item.label,
          title: item.label,
          rows: [
            {
              key: "gap",
              name: sides[item.gap < 0 ? 0 : 1],
              value: signed(item.gap),
              color: colors[item.gap < 0 ? 0 : 1],
            },
          ],
        }))}
      >
        {(active) => (
          <Field
            slots={slots}
            rows={rows}
            domain={wide}
            ticks={ticks}
            tick={tick}
            hideAxis
            height={scope.height ?? height}
            caption={bars === "chips" ? shared.oneChip(tick(unit), caption) : caption}
          >
            {(slot, place, i) => {
              const gap = items[i]?.gap ?? 0;
              return (
                <>
                  <Hit id={slot.id} active={active} />
                  <ChipBar
                    place={place}
                    from={0}
                    to={gap}
                    unit={unit}
                    solid={bars === "solid"}
                    turn={[i, items.length]}
                    color={chartColor(colors[gap < 0 ? 0 : 1])}
                  />
                  <FieldValue place={place} at={gap} under={gap < 0}>
                    {`${gap < 0 ? "−" : gap > 0 ? "+" : ""}${tick(Math.abs(gap))}`}
                  </FieldValue>
                </>
              );
            }}
          </Field>
        )}
      </Drawing>
    </div>
  );
}

function Survey({
  label,
  items,
  answers,
  format = { type: "percent", decimals: 0 },
  sort = "given",
  onSelect,
  className,
}: DivergingBarProps & { answers: readonly DivergingAnswer[] }): ReactElement {
  const words = useWords("divergingBar", divergingBarWords);
  const below = answers.filter((answer) => answer.side === "below");
  const above = answers.filter((answer) => answer.side === "above");
  const paint = (answer: DivergingAnswer) => {
    if (answer.side === "middle") return 4;
    const strong =
      answer.strong ??
      (answer.side === "below"
        ? answer === below[0] && below.length > 1
        : answer === above.at(-1) && above.length > 1);
    return answer.side === "below" ? (strong ? 1 : 2) : strong ? 7 : 6;
  };
  const rows = items.map((item) => {
    const whole = answers.reduce((sum, answer) => sum + (item.values?.[answer.key] ?? 0), 0) || 1;
    const share = (answer: DivergingAnswer) => (item.values?.[answer.key] ?? 0) / whole;
    const left =
      below.reduce((sum, answer) => sum + share(answer), 0) +
      answers.filter((a) => a.side === "middle").reduce((sum, a) => sum + share(a) / 2, 0);
    let at = -left;
    return {
      label: item.label,
      agrees: above.reduce((sum, answer) => sum + share(answer), 0),
      parts: answers.map((answer) => {
        const from = at;
        at += share(answer);
        return { answer, share: share(answer), from, to: at };
      }),
    };
  });
  if (sort !== "given")
    rows.sort((a, b) => (sort === "highest" ? b.agrees - a.agrees : a.agrees - b.agrees));
  const { model, scope, settings } = useDrawn((s) => {
    const { full } = writers(format, s);
    const best = [...rows].sort((a, b) => b.agrees - a.agrees);
    const top = best[0];
    const low = best.at(-1);
    return drawnModel(
      {
        label,
        xLabel: words.question,
        series: answers.map((answer) => ({ key: answer.key, name: answer.name })),
        rows: rows.map((row) => ({
          id: row.label,
          label: row.label,
          values: Object.fromEntries(row.parts.map((part) => [part.answer.key, part.share])),
        })),
        format,
        takeaway:
          top && low && top !== low
            ? words.spread(
                above.map((answer) => answer.name),
                top.label,
                full(top.agrees),
                low.label,
                full(low.agrees),
              )
            : null,
      },
      s,
    );
  });
  const { full } = writers(format, settings);
  const reach = Math.max(
    0.1,
    ...rows.flatMap((row) => [-(row.parts[0]?.from ?? 0), row.parts.at(-1)?.to ?? 0]),
  );
  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      onSelect={onSelect}
      header={
        <ul aria-label={words.answers} className="flex flex-wrap gap-x-4 gap-y-1 type-label-01">
          {answers.map((answer) => (
            <li key={answer.key} className="flex items-center gap-1.5 text-plot-key-text">
              <span
                aria-hidden="true"
                style={{ backgroundColor: step(paint(answer)) }}
                className="size-2.5 rounded-[2px]"
              />
              {answer.name}
            </li>
          ))}
        </ul>
      }
      marks={rows.map((row) => ({
        id: row.label,
        title: row.label,
        rows: row.parts.map((part) => ({
          key: part.answer.key,
          name: part.answer.name,
          value: full(part.share),
        })),
      }))}
    >
      {(active) => (
        <Field
          rows
          slots={rows.map((row) => ({
            id: row.label,
            label: row.label,
            end: <span className="font-semibold">{full(row.agrees)}</span>,
          }))}
          slotSize={40}
          domain={[-reach, reach]}
          ticks={[0]}
          tick={full}
          hideAxis
        >
          {(slot, place, i) => (
            <>
              <Hit id={slot.id} active={active} />
              {/* The whole row opens from the middle line. */}
              <span
                style={appear("row", i, rows.length)}
                className={cn("pointer-events-none absolute inset-0", appears)}
              >
                {rows[i]?.parts.map((part) =>
                  part.share === 0 ? null : (
                    <span
                      key={part.answer.key}
                      aria-hidden="true"
                      style={place.span(part.from, part.to)}
                      className="@container pointer-events-none absolute inset-y-1.5 px-px transition-[left,width] reduced-motion:transition-none"
                    >
                      <span
                        style={{
                          backgroundColor: step(paint(part.answer)),
                          color: `var(--vera-color-chart-diverging-text-0${paint(part.answer)})`,
                        }}
                        className="flex h-full items-center justify-center overflow-hidden rounded-drawing type-label-01 font-semibold tabular-nums"
                      >
                        <span className="@max-[30px]:hidden">{full(part.share)}</span>
                      </span>
                    </span>
                  ),
                )}
              </span>
            </>
          )}
        </Field>
      )}
    </Drawing>
  );
}
