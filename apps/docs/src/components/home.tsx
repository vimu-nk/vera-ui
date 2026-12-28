import { groups } from "virtual:groups";
import { Button, CodeSnippet, Link, SegmentedControl, Tooltip } from "@vera-ui/react";
import type { ReactElement } from "react";
import { useLook } from "@/lib/look";
import { navigation, pages } from "@/lib/pages";
import { version } from "../../../../packages/react/package.json";
import { HomeScreen } from "./home-screen";
import { BRANDS } from "./look-settings";

/** Theme, density and brand, right on the example, so a visitor sees what one setting does. */
function Controls(): ReactElement {
  const look = useLook();
  return (
    <div className="contents">
      <fieldset className="flex gap-1">
        <legend className="sr-only">Brand Color</legend>
        {BRANDS.map(({ name, value }) => (
          <Tooltip key={value} content={name}>
            <button
              type="button"
              aria-label={name}
              aria-pressed={look.brand === value}
              onClick={() => look.change({ brand: value })}
              className="group flex size-7 cursor-pointer items-center justify-center rounded-control outline-none focus-visible:outline-2 focus-visible:outline-focus max-md:size-9"
            >
              <span
                style={{ backgroundColor: value }}
                className="size-4 rounded-tag outline-offset-2 transition-[scale] duration-fast-02 group-hover:scale-110 group-aria-pressed:outline-2 group-aria-pressed:outline-border-strong-01 reduced-motion:transition-none"
              />
            </button>
          </Tooltip>
        ))}
      </fieldset>
      <SegmentedControl
        aria-label="Theme"
        size="sm"
        value={look.dark ? "dark" : "light"}
        onValueChange={(theme) => look.change({ theme: theme as "light" | "dark" })}
        options={[
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
      />
    </div>
  );
}

/** Every page by name, the way the back of a good book lists them. */
function Index(): ReactElement {
  const groups = navigation
    .flatMap((section) => section.items)
    .filter(({ items }) => items?.length);
  return (
    <section aria-labelledby="index" className="mt-20">
      <h2 id="index" className="type-heading-05 text-text-primary">
        Find Your Way
      </h2>
      <dl className="mt-6 border-border-subtle-01 border-t">
        {groups.map((group) => (
          <div
            key={group.id}
            className="grid gap-x-8 gap-y-3 border-border-subtle-01 border-b py-6 lg:grid-cols-[16rem_minmax(0,1fr)]"
          >
            <dt>
              <div className="type-heading-03 text-text-primary">
                {group.href ? (
                  <Link href={group.href} variant="standalone">
                    {group.label}
                  </Link>
                ) : (
                  group.label
                )}
              </div>
              <p className="mt-1 type-body-01 text-text-secondary">{ABOUT[group.label]}</p>
            </dt>
            <dd>
              <ul className="gap-x-8 md:columns-2 xl:columns-3">
                {group.items?.map(({ id, label }) => (
                  <li key={id} className="break-inside-avoid py-1">
                    <Link href={id} variant="standalone" className="type-body-02">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const ABOUT: Record<string, string> = {
  "Get Started": "From an empty folder to a page that works, in about ten minutes.",
  Foundations: "The decisions under everything: color, type, space, motion and words.",
  Personas: "Five people who use apps in very different ways, and how to build for each.",
  Patterns: "How the parts work together for jobs that every app has.",
  Writing: "The words on buttons, in errors and on empty pages.",
  Resources: "What is new, how to help, and the small print.",
  ...Object.fromEntries(groups.map(({ title, description }) => [title, description])),
};

export function Home(): ReactElement {
  return (
    <div className="mx-auto w-full max-w-[84rem] px-4 pt-8 pb-20 md:px-8 md:pt-12">
      <header className="mb-8 grid items-end gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <p className="mb-3 type-body-01">
            <Link href={`/resources/whats-new#${version.replaceAll(".", "")}`} variant="standalone">
              What's New in {version}
            </Link>
          </p>
          <h1 className="max-w-[18ch] type-heading-07 text-balance text-text-primary max-md:type-heading-06">
            For the Apps People Work In All Day
          </h1>
          <p className="mt-4 max-w-[56ch] type-body-02 text-text-secondary">
            Vera UI is an open source React design system for payroll, finance, fleets, schools and
            whatever else keeps a business going. The screen below is real. Go on, check a pay stub.
          </p>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <CodeSnippet code="npm install @vera-ui/react" />
          <div className="flex flex-wrap gap-2">
            <Button size="lg" href="/get-started">
              Get Started
            </Button>
            <Button size="lg" variant="secondary" href="/components/actions">
              See the Parts
            </Button>
          </div>
        </div>
      </header>
      <HomeScreen controls={<Controls />} />
      <Index />
      <footer className="mt-12 type-body-01 text-text-secondary">
        MIT license. {pages.length} pages, built with Vera UI itself.
      </footer>
    </div>
  );
}
