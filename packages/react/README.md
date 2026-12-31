# Vera UI

An open source design system for business apps, made with React, [Base UI](https://base-ui.com) and
Tailwind CSS v4. Buttons and forms, a full data table, charts, schedules, page layouts, light and
dark. Works with a keyboard, a screen reader and a thumb.

> Names of parts and settings stay the same within 1.x. The changelog says what is new.

## Install

```sh
npm install @vera-ui/react @phosphor-icons/react
```

You need React 19.2 or newer and Tailwind CSS 4.3 or newer.

```css
/* app.css */
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/react/fonts.css"; /* optional: IBM Plex, served from your own domain */
```

```tsx
import { Button } from "@vera-ui/react";

<Button onClick={approve}>Approve Payroll</Button>;
```

## With an AI Tool

The package brings its own instructions for AI coding tools, `AGENTS.md`, always for the version you
have. Point to them from the `AGENTS.md` of your app:

```md
Before you build or change a screen, read node_modules/@vera-ui/react/AGENTS.md and follow it.
```

Two skills come with it as well: `vera-ui` builds and changes screens, and `vera-review` lists what to
repair in a finished one. This adds them to Claude Code, Cursor, Copilot and other tools:

```sh
npx skills sync
```

## Your Own Parts

Build your own from Vera's classes, and change Vera's with `className` or `--vera-*` variables. The
command `vera-check` comes with the package. It finds colors, text sizes, corners and shadows that
somebody made up, and says what to use. Add it to the scripts of your app:

```json
"check:vera": "vera-check"
```

## Your Currency, Language and Units

The examples are American. Your app decides for itself, once, near its root:

```tsx
import { FormatProvider } from "@vera-ui/react";

<FormatProvider locale="de-DE" currency="EUR" timeZone="Europe/Berlin">
  <App />
</FormatProvider>;
```

The words inside the parts are English. `words` on the same provider translates or changes any of
them, and `englishWords` from `@vera-ui/react/words` has them all.

`units`, `hourCycle`, `weekStartsOn` and `paper` are there as well. All of them are optional.

## Only a Part of It

Every group is an entry of its own, with its own style file: `core`, `actions`, `forms`, `feedback`,
`overlays`, `navigation`, `data-display`, `data-table`, `charts`, `layout` and `planning`.

```css
@import "tailwindcss";
@import "@vera-ui/react/theme/base.css"; /* tokens, variants and the core */
@import "@vera-ui/react/theme/actions.css"; /* one line for each group */
```

```tsx
import { Button } from "@vera-ui/react/actions";
```

## Good to Know

- **Dark theme:** put `data-theme="dark"` on `<html>`.
- **Next.js:** parts that need the browser say so themselves with `"use client"`, so you can use them
  in server components.
- **Add-ons:** `@vera-ui/maps`, `@vera-ui/barcodes`, `@vera-ui/signature`, `@vera-ui/phone`,
  `@vera-ui/editor`, `@vera-ui/rive` and `@vera-ui/shipping`.

MIT licensed. IBM Plex comes under the SIL Open Font License.
