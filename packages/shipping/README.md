# Vera UI Shipping

Parts for shipping lines and terminals: bay plans, vessel profiles, berth and crane plans, vessel
schedules, a vessel map, yard maps, reefers, container tracking, space by sailing, free time and
carbon ratings.

## Install

It builds on `@vera-ui/react`, which your app needs first.

```sh
npm install @vera-ui/react @vera-ui/shipping
```

```css
/* app.css */
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/shipping/theme.css";
```

```tsx
import { VesselSchedule } from "@vera-ui/shipping";
import { VesselMap } from "@vera-ui/shipping/map"; // also needs @vera-ui/maps
```

MIT licensed.
