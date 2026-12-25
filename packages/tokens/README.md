# Vera UI Tokens

The design decisions of [Vera UI](https://www.npmjs.com/package/@vera-ui/react) as data: colors,
type, space, corners, shadows and motion, in light, dark and compact.

`@vera-ui/react` brings them along, so you only need this package to use the tokens without React.

```sh
npm install @vera-ui/tokens
```

```css
@import "@vera-ui/tokens/tokens.css"; /* CSS variables, such as --vera-interactive */
@import "@vera-ui/tokens/tailwind.css"; /* and the Tailwind CSS v4 theme */
```

The sources are JSON in the [W3C design token format](https://www.designtokens.org), so other tools
can read them: `@vera-ui/tokens/tokens/*.json` and `@vera-ui/tokens/resolver.json`.

MIT licensed.
