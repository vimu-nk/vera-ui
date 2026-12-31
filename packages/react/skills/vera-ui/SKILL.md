---
name: vera-ui
description: Builds and changes screens with Vera UI, the React design system in the @vera-ui packages. Use it in an app that has @vera-ui/react whenever a page, form, table, chart, dashboard, dialog or any other piece of interface is built, changed or styled, even when nobody names Vera, and when somebody wants to add Vera UI to an app or update it. Not for work on the Vera UI library itself.
---

# Building with Vera UI

The rules, the guide to a good page and the list of all parts come with the installed package, so they
fit the version this app has. This skill says when to read them and in which order to work.

## 1. Read the Instructions

Read all of `node_modules/@vera-ui/react/AGENTS.md` before you write any code, also for a small change.
In a monorepo, `node_modules` can be in the app's folder or higher up.

- **The package is there, the file isn't:** the version is older than 0.3.0. Say so and offer the update.
  Until then, read https://vera-ui.vimunk.com/llms.txt, which describes the newest version.
- **The package isn't there:** install it only when the user asked for Vera UI. Follow
  https://vera-ui.vimunk.com/get-started/install.md, and keep the order of the CSS imports. Then read
  the file.

Where it differs from what you remember about Vera, Tailwind or shadcn, the file is right.

**To update Vera,** only when the user asked for it:

1. Note the installed version, then read every part of https://vera-ui.vimunk.com/resources/whats-new.md that is newer.
2. Bring all `@vera-ui/` packages to the same version, and do what stands under "What to Replace".
3. Run the app's type check, `npx vera-check` and `npx skills sync`, then read the new `AGENTS.md`.
4. Look at the most important screens in light and in dark, because colors can change without an error.

Names stay the same within 1.x. An update from 0.x, or to a new main version, can need replacements.

## 2. Know the Work

For a new page, or a page that gets a new purpose, answer the four questions under "Composing a Page".
Look for the answers in the request, the routes, the data types and the other screens. Ask the user only
what you can't find and what would change the page. Tell them your answers in a few lines before you build.

For a small change, skip this and keep the arrangement that is there.

## 3. Choose Parts, Then Read Them

1. Find the parts in the list at the end of the file.
2. Read the settings of each one in the `.d.ts` files in `node_modules/@vera-ui/react/dist`, or in the
   add-on's own `dist`. TypeScript knows only the names, the comments say what they are for.
3. Look at how the app already uses Vera, and do it the same way: its frame, its providers, its words.

## 4. Build It

Follow the rules in the file. Build every state together with the full one, not afterwards.

## 5. Check It

1. Run `npx vera-check` on the files you changed, and the app's own type check. Repair what they find.
2. If you can open a browser, look at the screen in light, in dark, in compact and at 375 px, and use it
   once with the keyboard alone.
3. In dark, squint: does one area shine? Large blocks, cells and pictures need the soft colors from "Color by
   size", and the edges of fields already have the contrast they need. Don't make them brighter.
4. Type a long text into every field, and choose several where that is possible. Nothing may hide behind
   something else, and no field may have an empty line. Look at every icon beside a text of two lines: it
   belongs in the middle of the first one.
5. Go through "Signs That It Was Copied" once more, honestly.

At the end, say what you built, and name everything you did not check.
