# Vera UI Signature

Sign by finger, pen or mouse, or type a name. The record keeps what was agreed, who signed and when.

## Install

It builds on `@vera-ui/react`, which your app needs first.

```sh
npm install @vera-ui/react @vera-ui/signature
```

```css
/* app.css */
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/signature/theme.css";
```

```tsx
import { SignOff } from "@vera-ui/signature";

<SignOff
  statement="I received all 14 pallets in good condition."
  onSign={(record) => save(record)}
/>;
```

Whether a drawn signature is enough for your documents depends on the law where you work. Ask a lawyer.

MIT licensed.
