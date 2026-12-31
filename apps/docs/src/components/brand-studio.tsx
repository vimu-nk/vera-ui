import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { Button, Icon, Link, ProgressBar, SegmentedControl, Switch } from "@vera-ui/react";
import type { ReactElement } from "react";
import { brandAt, brandCss, brandScale, contrast, VERA_BLUE } from "@/lib/brand";
import { useLook } from "@/lib/look";
import { CodeBlock } from "./code";
import { BrandPicker } from "./look-settings";

const WHITE = "#FFFFFF";
const INK = "#171C26";
/** The dark theme's card color. */
const NIGHT = "#0B0C0F";
/** `interactive` and `link.primary` in theme-dark.tokens.json. */
const DARK_BUTTON = [0.53, 0.16, 262] as const;
const DARK_LINK = [0.74, 0.104, 262] as const;
/** `focus` in theme-light.tokens.json. */
const LIGHT_RING = [0.55, 0.1, 264] as const;

/** Pick one color; see the scale, whether text on it can be read, and the CSS to copy. */
export function BrandStudio(): ReactElement {
  const { brand } = useLook();
  const scale = brandScale(brand);
  const checks = [
    { what: "White text on a button", ratio: contrast(WHITE, scale[700] ?? WHITE), need: 4.5 },
    {
      what: "White text on a button, dark theme",
      ratio: contrast(WHITE, brandAt(brand, DARK_BUTTON)),
      need: 4.5,
    },
    { what: "Links on a card", ratio: contrast(scale[700] ?? WHITE, WHITE), need: 4.5 },
    {
      what: "Links on a card, dark theme",
      ratio: contrast(brandAt(brand, DARK_LINK), NIGHT),
      need: 4.5,
    },
    {
      what: "The focus ring on the page",
      ratio: contrast(brandAt(brand, LIGHT_RING), "#F5F7F9"),
      need: 3,
    },
  ];
  const css = `/* app.css, after Vera's theme */\n${brandCss(brand)}`;
  return (
    <div className="my-6">
      <div className="grid gap-8 rounded-container border border-border-subtle-01 bg-layer-01 p-4 md:grid-cols-[15rem_minmax(0,1fr)] md:p-6">
        <BrandPicker />
        <div className="min-w-0">
          <div className="mb-2 type-label-01 text-text-secondary">The Scale It Makes</div>
          <div className="flex overflow-hidden rounded-control">
            {Object.entries(scale).map(([step, value]) => (
              <span
                key={step}
                className="flex h-12 min-w-0 flex-1 items-end justify-center pb-1 type-label-01 max-md:text-transparent"
                style={{
                  backgroundColor: value,
                  color: contrast(INK, value) > contrast(WHITE, value) ? INK : WHITE,
                }}
              >
                {step}
              </span>
            ))}
          </div>
          <ul className="mt-4 mb-0 list-none p-0">
            {checks.map(({ what, ratio, need }) => {
              const good = ratio >= need;
              return (
                <li key={what} className="m-0 flex items-center gap-2 py-1 type-body-01">
                  <Icon
                    icon={good ? CheckCircle : WarningCircle}
                    size="md"
                    weight="fill"
                    label={good ? "Passes" : "Too weak"}
                    className={good ? "text-status-success-icon" : "text-status-danger-icon"}
                  />
                  <span className="min-w-0 flex-1">{what}</span>
                  <span className="tabular-nums text-text-secondary">{ratio.toFixed(1)} to 1</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 border-border-subtle-01 border-t pt-4 md:col-span-2">
          <Button>Approve Payroll</Button>
          <Button variant="subtle">Preview</Button>
          <SegmentedControl
            aria-label="Time Range"
            options={[
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
            ]}
          />
          <Switch label="Overtime Alerts" defaultChecked />
          <Link href="/components/link">Leave policy</Link>
          <div className="w-40">
            <ProgressBar label="Pay Stubs Checked" value={72} size="sm" />
          </div>
        </div>
      </div>
      {brand === VERA_BLUE ? (
        <p className="mt-4 type-body-01 text-text-secondary">
          This is Vera's own blue, so there is nothing to copy. Pick a color above.
        </p>
      ) : (
        <CodeBlock
          title="Copy This into Your App"
          language="CSS"
          code={css}
          lines={css.split("\n").map((line) => [[line]])}
        />
      )}
    </div>
  );
}
