# Vera UI Editor

A rich text editor, a message box, mentions, and letters with blanks to fill in, built on
[Tiptap](https://tiptap.dev).

## Install

It builds on `@vera-ui/react`, which your app needs first.

```sh
npm install @vera-ui/react @vera-ui/editor
```

```css
/* app.css */
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/editor/theme.css";
```

```tsx
import { RichTextEditor } from "@vera-ui/editor";

<RichTextEditor aria-label="Course Description" onValueChange={(text) => save(text)} />;
```

Pages that only show saved text can import `RichTextView` from `@vera-ui/editor/view`, which is about 3 kB
instead of the whole editor.

MIT licensed.
