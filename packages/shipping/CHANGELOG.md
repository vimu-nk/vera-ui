# @vera-ui/shipping

## 0.6.0

### Minor Changes

- e838592: - Dark is calm: the page is true black, text is a little softer, and edges are no brighter than they need to be. Fields keep 3 to 1. People who ask their device for more contrast (`prefers-contrast: more`) get 3 to 1 on every edge.
  - The larger the area, the softer the color, in both themes. Heatmaps, yards, bays and schedule blocks no longer end near white in dark or near black in light. Icons, links and the main button are richer in dark.
  - New colors: `accent-*-solid` for large blocks with white text, `layer-control` and `border-control` for secondary buttons, `border-field-hover`.
  - A new brand color now also reaches selected rows in dark.
  - Helper text in light is one step quieter than secondary text.
  - Containers in a Bay Plan have no outline anymore. `--vera-shipping-container` says how strong their color is.
  - The instructions and skills for AI tools explain how to choose a color by the size of its area.

### Patch Changes

- Updated dependencies [e838592]
- Updated dependencies [8ab095f]
  - @vera-ui/react@0.6.0
  - @vera-ui/maps@0.6.0

## 0.5.0

### Patch Changes

- Updated dependencies [5d7a558]
- Updated dependencies [30d9d53]
  - @vera-ui/react@0.5.0
  - @vera-ui/maps@0.5.0

## 0.4.1

### Patch Changes

- Updated dependencies [d0dd500]
  - @vera-ui/react@0.4.1
  - @vera-ui/maps@0.4.1

## 0.4.0

### Patch Changes

- Updated dependencies [1e5bdd8]
- Updated dependencies [1a190ab]
  - @vera-ui/react@0.4.0
  - @vera-ui/maps@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies [03acd57]
- Updated dependencies [13c7779]
- Updated dependencies [03acd57]
- Updated dependencies [03acd57]
- Updated dependencies [a392800]
- Updated dependencies [03acd57]
- Updated dependencies [03acd57]
- Updated dependencies [dac7087]
- Updated dependencies [03acd57]
  - @vera-ui/react@0.3.0
  - @vera-ui/maps@0.3.0

## 0.2.0

### Patch Changes

- b53d696: - Checkbox, Radio Group, Switch and Choice Tiles line up with the middle of their label.
  - Times in the month of an Event Calendar stay on one line, so events are no longer cut in half.
  - The hull of a Vessel Profile goes around the last bay, not through it.
- Updated dependencies [a500256]
- Updated dependencies [d5f4dd2]
- Updated dependencies [0647a4c]
- Updated dependencies [0647a4c]
- Updated dependencies [b53d696]
- Updated dependencies [e53dc36]
  - @vera-ui/react@0.2.0
  - @vera-ui/maps@0.2.0

## 0.1.2

### Patch Changes

- 91fa607: - `words` on `FormatProvider` now changes or translates every word in every part and add-on, also what only screen readers hear. Each package has its English words in one object to start from.
  - Pagination fits on the smallest phones, also with the page box and the buttons to both ends.
  - Counts of one are singular, such as "1 move". Cut-Off Times says "Planned tomorrow" and "Moved, was yesterday".
  - The table behind a Range Bar shows its mark again, and sentences over charts say "on December 5" and "in 2026".
- Updated dependencies [91fa607]
  - @vera-ui/react@0.1.2
  - @vera-ui/maps@0.1.2

## 0.1.1

### Patch Changes

- Updated dependencies [1547df7]
  - @vera-ui/react@0.1.1
  - @vera-ui/maps@0.1.1

## 0.1.0

### Minor Changes

- 89d4b20: The first release. Names can still change until 1.0, and when one does, this file says what to replace.

### Patch Changes

- Updated dependencies [89d4b20]
  - @vera-ui/react@0.1.0
  - @vera-ui/maps@0.1.0
