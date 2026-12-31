<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/docs/public/logo-dark.svg">
    <img src="apps/docs/public/logo-light.svg" alt="Vera UI" height="44">
  </picture>
</h1>

An open source, enterprise-grade design system for React: precise, bold and premium.
Behavior and accessibility come from [Base UI](https://base-ui.com); styling comes from
Tailwind CSS v4 and the Vera design tokens. MIT licensed.

**[Website](https://vera-ui.vimunk.com)** · [What's New](https://vera-ui.vimunk.com/resources/whats-new/)

> Names of parts and settings stay the same within 1.x. Only a new main version, such as 2.0, may break an app.

## Packages

| Package              | What it is                                                                       |
| -------------------- | -------------------------------------------------------------------------------- |
| `@vera-ui/tokens`    | Design tokens in DTCG JSON, built to CSS variables by Terrazzo (light and dark). |
| `@vera-ui/react`     | React components, the Tailwind theme file and the IBM Plex fonts.                |
| `@vera-ui/shipping`  | An add-on for shipping lines: bay, berth and crane plans, schedules, cut-offs.   |
| `@vera-ui/maps`      | An add-on for maps: places, routes, journeys and a location picker.              |
| `@vera-ui/barcodes`  | An add-on for codes: draw, print, scan, and check items off a list.              |
| `@vera-ui/signature` | An add-on for signing: draw or type, sign-off steps and signed records.          |
| `@vera-ui/phone`     | An add-on for phone numbers: type, show, choose a country, verify.               |
| `@vera-ui/editor`    | An add-on for writing: rich text, messages, mentions and letter templates.       |
| `@vera-ui/rive`      | An add-on for motion: Rive files in your colors, and twelve animated scenes.     |
| `apps/docs`          | The documentation website: guides, examples and settings (not published).        |
| `apps/storybook`     | The workshop: every component and foundation, plus tests (not published).        |

## Using it in an app

Apps need Tailwind CSS v4. Vera ships no compiled CSS: your Tailwind build picks up the
classes Vera uses.

```sh
pnpm add @vera-ui/react
```

```css
/* app.css */
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/react/fonts.css"; /* optional: IBM Plex, served from your own domain */
```

```tsx
import { Button, Icon } from "@vera-ui/react";
import { Plus } from "@phosphor-icons/react";

<Button startIcon={<Icon icon={Plus} />}>New order</Button>;
```

Apps that need a part of Vera can take just that. Every group is an entry of its own, with its
own style file: `core`, `actions`, `forms`, `feedback`, `overlays`, `navigation`, `data-display`,
`data-table`, `charts`, `layout` and `planning`.

```css
@import "tailwindcss";
@import "@vera-ui/react/theme/base.css"; /* tokens, variants and the core */
@import "@vera-ui/react/theme/actions.css"; /* one line for each group */
```

```tsx
import { Button } from "@vera-ui/react/actions";
```

A new part goes into one file in `packages/react/src/groups`, and `pnpm check` tells when the style
file of an add-on misses a group.

For shipping lines, add `@vera-ui/shipping` and import `@vera-ui/shipping/theme.css` after
Vera's own theme. Add-ons of your own can draw charts in the same style with the building blocks
in `@vera-ui/react/chart-kit`, and schedules with the ones in `@vera-ui/react/kit`. The vessel map
is in `@vera-ui/shipping/map` and also needs `@vera-ui/maps`.

The scanner in `@vera-ui/barcodes` brings its own reader file, which most build tools serve by
themselves. If the scanner says that it did not load, copy `@vera-ui/barcodes/zxing_reader.wasm`
next to your own files and call `configureScanner({ readerFile: "/zxing_reader.wasm" })` once.

The Rive Player in `@vera-ui/rive` brings an engine file in the same way: copy
`@vera-ui/rive/rive.wasm` and call `configureRive({ engineFile: "/rive.wasm" })` if it does not
load. The animated scenes need no engine: `import { AnimatedScene } from "@vera-ui/rive/scenes"`.
Pages that only show saved texts can import `RichTextView` from `@vera-ui/editor/view`, which is
3 kB instead of the whole editor.

Dark theme: set `data-theme="dark"` on `<html>` (or any element). Reduced motion follows the
OS setting, or set `data-motion="reduced"` for an in-app switch. Rebrand by overriding
`--vera-*` variables after the theme import.

Money, numbers, dates, clocks, units and paper follow one setting, US by default:

```tsx
<FormatProvider locale="de-DE" currency="EUR" units="metric">
```

It works in Next.js too: every part that needs the browser says so itself, so a server component can
show it.

## Working on Vera UI

Needs Node 22.14+ and pnpm 12.

```sh
pnpm install
pnpm storybook        # the workshop on http://localhost:6006
pnpm check            # lint, build, typecheck, package checks, size budgets, tests
```

| Script                                | Does                                                                                                            |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `pnpm build`                          | Builds tokens (Terrazzo) and the React package (tsdown).                                                        |
| `pnpm lint` / `pnpm format`           | Biome.                                                                                                          |
| `pnpm test`                           | Runs every story as a test in Chromium (Vitest browser mode), in light and dark, with axe accessibility checks. |
| `pnpm build:storybook`                | Static Storybook in `apps/storybook/storybook-static`.                                                          |
| `pnpm website` / `pnpm build:website` | The documentation website on http://localhost:6010, or as plain files in `apps/docs/dist/client`.               |
| `pnpm changeset`                      | Records a change for the next release.                                                                          |

If Playwright can't download its browser, point tests at a local Chromium:
`VERA_CHROMIUM=/path/to/chrome pnpm test`. `VERA_BROWSER=firefox` or `webkit` (the engine of
Safari) runs them in another browser.

How to send a change is in [CONTRIBUTING.md](CONTRIBUTING.md), and how a version gets to npm in
[RELEASING.md](RELEASING.md).

## Layout

```
packages/
  tokens/   src/*.tokens.json, vera.resolver.json, terrazzo.config.ts, tailwind.css
  react/    src/<component>/, theme.css, fonts.css, tsdown.config.ts
apps/
  docs/       content/ (the pages), src/demos/ (their examples), build/
  storybook/  .storybook/, src/<section>/
```
