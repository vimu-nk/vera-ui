# Vera UI Phone

Type a phone number in any style, pick a country, show, call and copy it, and check it with a code.

## Install

It builds on `@vera-ui/react`, which your app needs first.

```sh
npm install @vera-ui/react @vera-ui/phone
```

```css
/* app.css */
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/phone/theme.css";
```

```tsx
import { Field } from "@vera-ui/react";
import { PhoneInput } from "@vera-ui/phone";

<Field label="Mobile Number">
  <PhoneInput defaultCountry="US" onValueChange={(number) => save(number)} />
</Field>;
```

The value is always the international form, such as `+12125550123`.

MIT licensed.
