# The documentation website

Built from Vera's own parts. Pages are MDX files in `content`, and every page becomes a plain
HTML file, so any web host can serve it.

```sh
pnpm build            # once, in the root: the website uses the built packages
pnpm website          # http://localhost:6010
```

| Script               | Does                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `pnpm build`         | Writes the website to `dist/client`, with `llms.txt` and a `.md` twin of every page.        |
| `pnpm check`         | Opens every built page in light, dark and on a phone: accessibility, links, errors, width.  |
| `pnpm build:preview` | Writes it to `dist/preview` as one page with relative paths, to show it without an address. |

## Writing a component page

1. Put the examples in `src/demos/<part>/`, one file each, with a default export. They are real
   code: the page shows the file and runs it.
2. Write `content/components/<part>.mdx`. Start from `button.mdx` and keep its order: the live
   example, When to Use It, Examples, Do and Don't, Wording, Keyboard and Screen Readers,
   Settings, Related.
3. Describe a setting where it lives, in the comment above it in the package. `<Props of="Button" />`
   reads it from there. The build lists settings without a description.

| In a page                                      | Shows                                              |
| ---------------------------------------------- | -------------------------------------------------- |
| `<LiveDemo of="button/live" />`                | An example with switches for theme, width, density |
| `<Demo of="button/sizes" />`                   | An example and its code                            |
| `<Compare><Do of="…">…</Do><Dont …></Compare>` | Two examples beside each other                     |
| `<Keys rows={[["Enter", "Presses it."]]} />`   | What keys do                                       |
| `<Props of="Button" />`                        | The settings table                                 |
| `<Related pages={["link"]} />`                 | Links to other parts                               |

A new group of components goes into `GROUPS` in `src/lib/pages.ts`.
