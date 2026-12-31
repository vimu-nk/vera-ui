# Vera UI Rive

Plays [Rive](https://rive.app) files in your app's colors, with a still picture for people who want less
motion, and brings twelve animated scenes drawn in code.

## Install

It builds on `@vera-ui/react`, which your app needs first.

```sh
npm install @vera-ui/react @vera-ui/rive
```

```css
/* app.css */
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/rive/theme.css";
```

```tsx
import { AnimatedScene } from "@vera-ui/rive/scenes"; // needs no engine

<AnimatedScene name="all-done" />;
```

The Rive Player brings an engine file, which most build tools serve by themselves. If it does not load,
copy `@vera-ui/rive/rive.wasm` next to your own files and call
`configureRive({ engineFile: "/rive.wasm" })` once.

MIT licensed.
