# Vera UI Maps

Places, routes and areas on a map in Vera's colors, a list beside it, journeys that play again, a
location picker and an area editor. It works without a map service, and streets can come from one of
your choice.

## Install

It builds on `@vera-ui/react`, which your app needs first.

```sh
npm install @vera-ui/react @vera-ui/maps
```

```css
/* app.css */
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/maps/theme.css";
```

```tsx
import { MapView } from "@vera-ui/maps";

<MapView
  label="Our Offices"
  places={[{ id: "ny", title: "New York", at: [-74.006, 40.713] }]}
  height={400}
/>;
```

Positions are longitude first, then latitude, as in GeoJSON.

MIT licensed. The land comes from Natural Earth, which is in the public domain.
