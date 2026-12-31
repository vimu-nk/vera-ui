# Vera UI

An open source design system for React: nine npm packages, a Storybook that is also the test suite,
and a documentation website. Everything is made for enterprise apps of any kind (dashboards, HR,
payroll, finance, education, fleets, logistics), so names and examples stay neutral.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the setup and [RELEASING.md](RELEASING.md) before a release.

## Where Things Are

| Folder                                                                          | What Is in It                                                                                                        |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `packages/tokens`                                                               | Design tokens as DTCG JSON in `src/*.tokens.json`, built by Terrazzo                                                 |
| `packages/react`                                                                | The parts, one folder each in `src`. `src/groups/*.ts` says what every entry exports. `src/lib` holds shared helpers |
| `packages/shipping`, `maps`, `barcodes`, `signature`, `editor`, `phone`, `rive` | Add-ons. They use shared internals from `@vera-ui/react/kit` and `/chart-kit`                                        |
| `apps/storybook/src`                                                            | Stories for every part and state. Stories are the tests                                                              |
| `apps/docs`                                                                     | The website. Pages are MDX in `content`, examples are in `src/demos`. See its README                                 |

## Commands

```sh
pnpm install
pnpm build        # packages first: the website and the package checks use the built files
pnpm storybook    # http://localhost:6006
pnpm website      # http://localhost:6010
pnpm lint         # Biome. `pnpm format` repairs
pnpm typecheck
pnpm check        # everything, before a pull request
```

- The tests need a browser once: `pnpm --filter @vera-ui/storybook exec playwright install chromium`.
- The full suite is about 1,930 tests and takes many minutes. While you work, run one folder in
  one theme, from `apps/storybook`:
  `pnpm exec vitest run src/feedback --project "stories (light)*"`
- `VERA_BROWSER=firefox` or `webkit` runs the tests in that engine. `VERA_CHROMIUM` points at a Chromium you have.
- After a failure, run only what failed again. Don't rebuild packages while tests run: they fail for no reason.
- `apps/docs`: `pnpm build`, then `node build/check.mjs components/button` checks single pages.
- Search with `git grep`. A plain grep also reads `storybook-static` and `dist`.

## How Vera Looks and Moves

In this order; when two clash, the higher one wins. Under all of them: WCAG 2.2 AA, a keyboard, and a thumb on a phone.

1. **Distinctive, never default.** No value ships because Tailwind, Base UI or a template had it.
2. **Clear before clever.** Say what this is, what is happening and what I can do.
3. **Bold where it matters.** One main action per area.
4. **Finished in every state.** Hover, focus, loading, empty, wrong, disabled, dark, compact, phone.
5. **Fast for experts, friendly for first-timers.**
6. **Motion that explains,** and gives way to reduced motion.

- Never: gradients, glows, blur, glass, a colored stripe on a card, cards in cards, pills everywhere, emoji as icons, ALL CAPS, `title=` tooltips.
- Nothing is wider than its content needs. Menus and lists hug their longest option. No blank space inside cards.
- Changed numbers roll and changed words flash (`LiveValue`). Things that leave do it smoothly (`lib/leaving.ts`).
- Danger actions are always red, also at rest. The bin icon means delete, never archive.
- Bars in charts are solid, start at zero, and there is no second axis. Meters are solid; segmented is an option.
- Words in charts have no outline. What can lie over a bar gets a small plate (`bg-(--vera-plot-surface)`).
  Lines over bars use `chart.line`, and the bars behind them are soft with a strong edge at their end.
- The ground of a map is gray, and color belongs to what an app puts on it. Words beside a marker or on a line stand on a
  small plate, never with an outline, and nothing lies under the buttons of the map. What moves glides there, it never jumps.
- Yellow only means a warning. A note for the own team has a gray bar with a purple
  lock and never a purple ground, a blank that the app fills in is teal, and a name is blue.
- What needs somebody comes first, with its reason and since when. What is fine stays small, below it. Each row says one
  thing: the value that decides, with its name, and the rest in quiet words (`ReeferMonitor`, `LegUtilization`).
- A bar of tools shows what people use most. The rest goes into a few menus with a clear name (`EditorBar`), never into
  a long row of equal icons or behind three dots. What a menu inserts, `/` on an empty line offers too.
- A field for one thing is one box: country, number, extension and check mark of a phone number stand in one, as wide as a
  number. Below it stands only what is wrong or needs a look.
- A decision is answered calmly: its status stands beside the name for a moment, then the next thing slides in.
  No throwing, stamping or bouncing. A second press in that time does nothing.
- In calendars, dates of the month are strong, other months step back, and events have no edge around them.
- The larger the area, the softer the color. Rich for icons, links and the main button (`interactive`, `support-*-icon`),
  middle for bars, lines, meters and routes (`chart-categorical`), soft for blocks and cells (`accent-*-solid`, `accent-*-subtle`,
  `chart-sequential`). In dark no large area comes near white, in light none comes near black.
- All colors are calm: the main blue has a strength (chroma) of 0.16 in dark and 0.15 in light, the other colors go with it,
  and red loses only half as much. The focus ring is a soft blue at about 5 to 1. Don't make a color stronger to stand out.
- Dark is true black. Field edges have 3 to 1 there and hardly more, and `prefers-contrast: more` makes all edges stronger.
  `scripts/check-colors.mjs` keeps every pair between too faint and too harsh. Don't widen its limits to pass.
- Inside a field the space is the same on all sides, and there is no empty line. The place to type is as wide as
  its text (`field-sizing: content`), never a fixed room. Fields with chips use `chipFieldClass` and its neighbors in
  `lib/input-styles.ts`.
- An icon beside text that can wrap gets `h-lh shrink-0`: the middle of a box as high as one line. An icon larger than the
  line goes into a `flex h-lh items-center` span with the text style of the words. Never `mt-px` by eye.
- In dark, what floats is as dark as a card: one thin edge (`border.subtle.02`), a dimmed page, no lighter surface.
- A chosen row is the quiet `layer.01.selected` with `text.selected`. The needle and the icon carry the brand.
- Scrollbars inside the frame show only on hover and while scrolling: `ScrollArea`, or `quietScrollbar` from
  `lib/scroll-focus.ts` where content of the app needs the full height.
- A shortcut is drawn with `Kbd`: signs for Shift, Enter, Tab, Backspace and arrows, words for Ctrl, Alt and Esc.
- The bar on top and the side bar are one surface. The page lies in it like a sheet with one line and one round corner,
  drawn by `AppShell`. In the bar, a count is a red dot; the number is read out and stands in the panel.
- Borders on the page. Shadows only for things that float.
- The logo is a V from two strokes with soft corners: the left one in the color of the text, the right one, a part of its own,
  in the brand color (`apps/docs/src/components/logo.tsx`, and as files in `apps/docs/public`). It has no box around it. Only
  the home screen of a phone gets the blue tile with white strokes (`apple-touch-icon.png`). Never redraw or tilt it.
- No ready-made pages, in stories or on the website: people and AI tools copy them as they are. Show parts,
  and explain pages in words (`content/patterns/composing-a-page.mdx`).
- Row actions show on hover, on keyboard focus and always on touch.
- Every drag also has a menu way and a keyboard way.
- On phones, menus and popovers become bottom sheets, and wide schedules become a list.

## Words and Examples

- US spelling, names, cities and dollars. Plain, warm words, no blame, no em-dashes.
- Title Case for titles, labels, buttons, tabs, column headers and statuses ("Docks and Yards").
  Sentences keep normal case. Units stay lowercase ("Delayed 25 min").
- Every word a part shows or reads out can be changed by the app: keep it in the part's `words.ts`, add it to
  `src/words.ts` and read it with `useWords`. Never compare a word in code. `scripts/check-words.mjs` finds misses.
- Language, currency, units, time zone, clock and first weekday come from `FormatProvider`. Never
  name a currency in an example, and never format a number or a date by hand.

## Code Rules

- **Tokens only.** No number or color of your own. Utilities are named after tokens: `bg-layer-01`,
  `rounded-control`, `type-body-01`, `duration-fast-02`, `p-inset-md`, `h-control-md`,
  `z-(--vera-z-popover)`. Variants: `dark:`, `compact:`, `reduced-motion:`, `segmented:`.
- `packages/tokens/tailwind.css` is generated: change the JSON and run the build. A color that differs in
  dark also goes into `terrazzo.config.ts`. A blue with a lightness of its own also goes into `BRAND` there, or a
  new brand color doesn't reach it. A new radius, or a new group of named
  spaces such as `control-`, also goes into `lib/cn.ts`.
- `sm` is 20rem here; use `md` for "wider than a phone". `rounded-2xl` doesn't exist. Container
  variants are `@max-2xl:`; `max-@2xl:` silently does nothing.
- Class names are full literal strings, or Tailwind doesn't find them.
- Compose with `render={<Button />}`. Tooltips are `{...hint(text)}` from `lib/hint.ts`.
- In charts use Button with `hint`, not IconButton, which adds 25 kB.
- Write a comment above every setting. The tables on the website are made from them.
- Dates: use `lib/time.ts` (`toDay`, `daysBetween`, `toInstant`, `formatExact`). Never count days by
  subtracting 24 hours. Zones are place names ("America/New_York"), and exact times show the UTC offset.
- Pointer capture goes through `lib/hold-pointer.ts`, because Safari and Firefox can throw.
- Since 1.0, names are a promise: parts, settings, tokens, classes and words. Don't rename or remove one. Add the new name
  beside it, let the old one work, and mark it `@deprecated` with what to use. If it really has to go, the changeset is
  `major`, and What's New says what to replace. Something new is `minor`, a repair is `patch`.
- Each package has a size budget in `.size-limit.js`. Raise one only for a reason you can say.

## Tests

- Every story runs in light and dark with an axe check. A repair starts with a story that fails without it.
- Fading things: `await waitFor(() => expect(el).toBeVisible())`. After closing a menu or dialog, wait
  until it is gone, or axe looks at it halfway.
- An `aria-label` must contain the visible text. A plain `div` can't have one; use a `section`.
- An input in a popup inside a `Field` takes the field's label, so give it its own `aria-labelledby`.
- "Failed to fetch dynamically imported module" after new imports: run it again.
- Pasting and dragging by hand-made events differs by browser. Use `apps/storybook/src/clipboard-event.ts`.

## A New Part

Follow [the guide](apps/docs/content/resources/contributing.mdx): tokens, one folder, an export in its group, a story
for each state, a size budget, a page on the website with a Do and a Don't, its line in
`suits.yaml`, `pnpm agents` for the instructions that AI tools get, then `pnpm check` and `pnpm changeset`.
