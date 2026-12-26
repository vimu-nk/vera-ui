import { Slider as BaseSlider } from "@base-ui/react/slider";
import { type ReactElement, type ReactNode, useState } from "react";
import { cn } from "../lib/cn";
import { useInputFormat } from "../lib/input-format";
import { useWords } from "../lib/use-words";
import { NumberInput } from "../number-input/number-input";
import { sliderWords } from "./words";

type SliderValue = number | readonly [number, number];

export interface SliderMark {
  value: number;
  /** Text under the mark. Leave it out for a tick only. */
  label?: ReactNode;
}

export interface SliderProps {
  /** Names the slider, in Title Case: "Budget", "Shift Length". */
  label: ReactNode;
  /** Hides the label but keeps it for screen readers. */
  hideLabel?: boolean;
  /** One number, or two for a range. */
  value?: SliderValue;
  defaultValue?: SliderValue;
  /** Called while dragging. */
  onValueChange?: (value: SliderValue) => void;
  /** Called once when dragging ends or a key is released: the moment to fetch. */
  onValueCommitted?: (value: SliderValue) => void;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** @default 1 */
  step?: number;
  /**
   * How to show values, such as `{ style: "unit", unit: "hour" }`. `{ style: "currency" }` uses
   * the FormatProvider's currency.
   */
  format?: Intl.NumberFormatOptions;
  /** Ticks along the track, with optional labels such as "Low" and "High". */
  marks?: readonly (number | SliderMark)[];
  /** Show the current value next to the label. @default true */
  showValue?: boolean;
  /** Number boxes beside the slider, for exact values. */
  inputs?: boolean;
  /** Names of the two thumbs of a range. @default ["Minimum", "Maximum"] */
  thumbLabels?: readonly [string, string];
  disabled?: boolean;
  name?: string;
  className?: string;
}

/**
 * Pick a value or a range by dragging, for things where the rough position matters more than
 * the exact number. Add `inputs` when exact numbers matter too. Arrow keys step, Page Up and
 * Down take bigger steps.
 */
export function Slider({
  label,
  hideLabel = false,
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  step = 1,
  format,
  marks,
  showValue = true,
  inputs = false,
  thumbLabels: ownLabels,
  disabled,
  name,
  className,
}: SliderProps): ReactElement {
  const words = useWords("slider", sliderWords);
  const thumbLabels = ownLabels ?? [words.minimum, words.maximum];
  const written = useInputFormat(format);
  const [inner, setInner] = useState<SliderValue>(defaultValue ?? min);
  const current = value ?? inner;
  const range = Array.isArray(current);
  const values: number[] = range ? [...(current as readonly number[])] : [current as number];
  const percent = (v: number) => ((v - min) / (max - min)) * 100;
  const allMarks = (marks ?? []).map((mark) => (typeof mark === "number" ? { value: mark } : mark));
  const labeled = allMarks.some((mark) => mark.label !== undefined);

  const change = (next: SliderValue) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const box = (index: number) => (
    <NumberInput
      aria-label={range ? thumbLabels[index] : typeof label === "string" ? label : undefined}
      value={values[index] ?? null}
      min={min}
      max={max}
      step={step}
      format={format}
      steppers={false}
      size="md"
      disabled={disabled}
      className="w-28 shrink-0"
      onValueChange={(next) => {
        if (next === null) return;
        if (!range) {
          change(next);
          return;
        }
        const pair: [number, number] = [values[0] ?? min, values[1] ?? max];
        pair[index] = next;
        if (pair[0] > pair[1]) pair.sort((a, b) => a - b);
        change(pair);
      }}
    />
  );

  return (
    <BaseSlider.Root
      value={current as number | number[]}
      onValueChange={(next) =>
        change(Array.isArray(next) ? ([next[0], next[1]] as [number, number]) : (next as number))
      }
      onValueCommitted={(next) =>
        onValueCommitted?.(
          Array.isArray(next) ? ([next[0], next[1]] as [number, number]) : (next as number),
        )
      }
      min={min}
      max={max}
      step={step}
      locale={written.locale}
      format={written.format}
      disabled={disabled}
      name={name}
      className={cn("flex w-full min-w-0 flex-col gap-2 data-[disabled]:opacity-60", className)}
    >
      <div
        className={cn(
          "flex items-baseline justify-between gap-4",
          hideLabel && !showValue && "sr-only",
        )}
      >
        <BaseSlider.Label
          className={cn("type-label-01 font-medium text-field-label", hideLabel && "sr-only")}
        >
          {label}
        </BaseSlider.Label>
        {showValue && !inputs && (
          <BaseSlider.Value className="type-label-01 tabular-nums text-text-secondary">
            {(formatted) => formatted.join(" – ")}
          </BaseSlider.Value>
        )}
      </div>
      <div className="flex items-center gap-3">
        {inputs && range && box(0)}
        <div className={cn("flex min-w-0 flex-1 flex-col", labeled && "pb-5")}>
          <BaseSlider.Control className="relative flex h-6 w-full cursor-pointer touch-none items-center select-none data-[disabled]:cursor-not-allowed">
            <BaseSlider.Track className="relative h-1 w-full rounded-full bg-slider-track">
              <BaseSlider.Indicator className="rounded-full bg-slider-range" />
              {allMarks.map((mark) => (
                <span
                  key={mark.value}
                  aria-hidden="true"
                  className="absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slider-mark-dot"
                  style={{ left: `${percent(mark.value)}%` }}
                />
              ))}
              {values.map((_, index) => (
                <BaseSlider.Thumb
                  // biome-ignore lint/suspicious/noArrayIndexKey: thumbs are fixed positions.
                  key={index}
                  index={index}
                  aria-label={range ? thumbLabels[index] : undefined}
                  getAriaValueText={
                    values.length === 2
                      ? (written) => (index === 0 ? words.start : words.end)(written)
                      : undefined
                  }
                  className={cn(
                    "size-4 rounded-full border-2 border-slider-thumb-border bg-slider-thumb shadow-raised",
                    "transition-[scale,box-shadow] duration-fast-02 ease-productive-standard",
                    "hover:scale-110 data-[dragging]:scale-125 reduced-motion:hover:scale-100 reduced-motion:data-[dragging]:scale-100",
                    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
                    "data-[disabled]:cursor-not-allowed",
                    // A bigger grab area on touch screens.
                    "before:absolute before:-inset-2.5 before:rounded-full before:content-['']",
                  )}
                />
              ))}
            </BaseSlider.Track>
          </BaseSlider.Control>
          {labeled && (
            <div aria-hidden="true" className="relative">
              {allMarks.map(
                (mark) =>
                  mark.label !== undefined && (
                    <span
                      key={mark.value}
                      className="absolute top-1 -translate-x-1/2 type-helper-01 whitespace-nowrap text-slider-mark first:translate-x-0 last:-translate-x-full"
                      style={{ left: `${percent(mark.value)}%` }}
                    >
                      {mark.label}
                    </span>
                  ),
              )}
            </div>
          )}
        </div>
        {inputs && box(range ? 1 : 0)}
      </div>
    </BaseSlider.Root>
  );
}
