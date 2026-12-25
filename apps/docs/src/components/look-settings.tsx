import { Check, SlidersHorizontal } from "@phosphor-icons/react";
import {
  AppHeaderAction,
  Button,
  Field,
  Icon,
  Link,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SegmentedControl,
  Select,
  Switch,
  TextInput,
  Tooltip,
} from "@vera-ui/react";
import { type ReactElement, useEffect, useState } from "react";
import { isHex, VERA_BLUE } from "@/lib/brand";
import { USUAL, useLook } from "@/lib/look";
import { REGIONS, type RegionId } from "@/lib/regions";

/** Colors that show how far a brand can move away from Vera's blue. */
export const BRANDS = [
  { name: "Vera Blue", value: VERA_BLUE },
  { name: "Pine", value: "#14694B" },
  { name: "Plum", value: "#7A2E73" },
  { name: "Brick", value: "#A33B1F" },
  { name: "Deep Teal", value: "#0B6478" },
  { name: "Graphite", value: "#4A5260" },
] as const;

/** One color for the whole website: ready ones, or your own. */
export function BrandPicker(): ReactElement {
  const { brand, change } = useLook();
  const [typed, setTyped] = useState(brand);
  useEffect(() => setTyped(brand), [brand]);
  const own = typed.startsWith("#") ? typed : `#${typed}`;
  return (
    <div>
      <fieldset className="mb-3 flex flex-wrap gap-2">
        <legend className="mb-2 type-label-01 text-text-secondary">Brand Color</legend>
        {BRANDS.map(({ name, value }) => {
          const chosen = value === brand.toUpperCase();
          return (
            <Tooltip key={value} content={name}>
              <button
                type="button"
                aria-label={name}
                aria-pressed={chosen}
                onClick={() => change({ brand: value })}
                style={{ backgroundColor: value }}
                className="flex size-8 cursor-pointer items-center justify-center rounded-control text-white outline-none transition-[scale] duration-fast-02 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:scale-95 max-md:size-11 reduced-motion:transition-none"
              >
                {chosen && <Icon icon={Check} size="sm" weight="bold" />}
              </button>
            </Tooltip>
          );
        })}
      </fieldset>
      <Field
        label="Your Own Color"
        error={typed && !isHex(own) ? "Use six letters and numbers, such as #0B6478." : undefined}
      >
        <TextInput
          value={typed}
          spellCheck={false}
          autoComplete="off"
          onChange={(event) => {
            const next = event.currentTarget.value.trim();
            setTyped(next);
            const hex = next.startsWith("#") ? next : `#${next}`;
            if (isHex(hex)) change({ brand: hex.toUpperCase() });
          }}
        />
      </Field>
    </div>
  );
}

/** Theme, density, motion, brand and region for the whole website, behind one button. */
export function LookSettings(): ReactElement {
  const look = useLook();
  return (
    <Popover>
      <PopoverTrigger render={<AppHeaderAction icon={SlidersHorizontal} label="Look and Feel" />} />
      <PopoverContent
        title="Look and Feel"
        description="Changes every page and every example. Your browser remembers it."
        align="end"
        footer={
          <Button variant="ghost" onClick={() => look.change({ ...USUAL, reader: look.reader })}>
            Back to Vera's Own
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <div>
            <div className="mb-1 type-label-01 text-text-secondary">Theme</div>
            <SegmentedControl
              aria-label="Theme"
              fullWidth
              value={look.theme}
              onValueChange={(theme) => look.change({ theme: theme as typeof look.theme })}
              options={[
                { value: "system", label: "Device" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
            />
          </div>
          <Switch
            checked={look.density === "compact"}
            onCheckedChange={(on) => look.change({ density: on ? "compact" : "default" })}
            label="Compact Density"
          />
          <Switch
            checked={look.motion === "reduced"}
            onCheckedChange={(on) => look.change({ motion: on ? "reduced" : "full" })}
            label="Less Motion"
          />
          <BrandPicker />
          <Link href="/get-started/your-brand" variant="standalone">
            Use This Brand in Your App
          </Link>
          <Field label="Region" description="How the examples write money, numbers and dates.">
            <Select
              value={look.region}
              onValueChange={(region) => look.change({ region: region as RegionId })}
              items={REGIONS.map(({ id, name, settings }) => ({
                value: id,
                label: `${name}, ${settings.currency}`,
              }))}
            />
          </Field>
          <div>
            <div className="mb-1 type-label-01 text-text-secondary">Units</div>
            <SegmentedControl
              aria-label="Units"
              fullWidth
              value={look.units}
              onValueChange={(units) => look.change({ units: units as typeof look.units })}
              options={[
                { value: "metric", label: "Metric" },
                { value: "imperial", label: "Imperial" },
              ]}
            />
          </div>
          <Link href="/foundations/regions-and-formats" variant="standalone">
            Set the Region of Your App
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
