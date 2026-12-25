# Contributing

Problems, ideas and pull requests are welcome.

## Found a problem?

Open an issue and say three things: what you did, what you expected, and what happened. A small
example that shows it is the best report. A part that somebody can't use with a keyboard or a screen
reader is always a problem and never a wish. For anything about security, see
[SECURITY.md](SECURITY.md) instead.

## Set it up

You need Node 22.14 or newer, and pnpm 12.

```sh
pnpm install
pnpm build      # builds the packages
pnpm storybook  # the workshop, where you build and look
pnpm website    # the documentation
pnpm check      # everything a pull request is checked for
```

The tests run in Chromium. Get it once with `pnpm --filter @vera-ui/storybook exec playwright install chromium`,
or point `VERA_CHROMIUM` at one you have. `VERA_BROWSER=firefox pnpm test` runs them in Firefox, and
`VERA_BROWSER=webkit` in the engine of Safari. A pull request is checked in all three.

## A pull request

1. For a new part, open an issue first. It saves you work when the part already exists under
   another name, or when two parts together can do it.
2. Follow the steps in [the guide for new parts](apps/docs/content/resources/contributing.mdx):
   tokens and no numbers of your own, a story for each state, a page on the website.
3. Write a story that fails without your change. Stories are the tests.
4. Run `pnpm check`.
5. Run `pnpm changeset` when people who use Vera UI would notice the change.

Words follow US spelling. Titles, labels and actions use Title Case, and sentences don't.

By contributing you agree that your work is under the [MIT license](LICENSE).
