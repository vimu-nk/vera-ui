# Vera UI Barcodes

Draw barcodes and QR codes, print them on labels, read them with the camera or a handheld scanner, and
check items off a list.

## Install

It builds on `@vera-ui/react`, which your app needs first.

```sh
npm install @vera-ui/react @vera-ui/barcodes
```

```css
/* app.css */
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/barcodes/theme.css";
```

```tsx
import { QrCode } from "@vera-ui/barcodes";

<QrCode value="https://example.com/orders/4821" label="Order 4821" />;
```

The scanner brings its own reader file, which most build tools serve by themselves. If the scanner says
that it did not load, copy `@vera-ui/barcodes/zxing_reader.wasm` next to your own files and call
`configureScanner({ readerFile: "/zxing_reader.wasm" })` once.

MIT licensed.
