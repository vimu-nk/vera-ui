# @vera-ui/react

## 0.2.0

### Minor Changes

- a500256: - The Bulk Action Bar takes the place of the Table Toolbar while rows are chosen, so no row moves and it stays in view at the top. On phones it is still at the bottom. If people export chosen rows, put an `ExportMenu` in the bar too, because the one in the toolbar is covered.
  - Copying says so: the copy button of the Bulk Action Bar and the Export Menu show how many rows were copied, or that it failed, and the rows flash.
  - Status labels (Lozenge) are stronger in light mode.
  - The tokens `bulk.count-background` and `bulk.radius` are gone, because the number of chosen rows has no box anymore.
- d5f4dd2: - Charts and gauges open from where they grow when they show up. With reduced motion they are there at once.
  - While people point at a chart, the numbers show in a tooltip beside the pointer. With `readout="above"` the numbers over the chart now stay on the latest finished period.
  - Toggle buttons, also in a Toolbar, are easier to tell apart: the icon of one that is on gets solid, or bold when it stands alone, and the background is stronger.
  - The Floating Action Button is 48 pixels high, not 56.
  - Quiet buttons show the mouse on every background, also on a gray one.
  - Chosen days outside the month can be read in the Calendar.
- 0647a4c: - New: Photo Editor. People add a profile photo or a logo, then move, zoom and turn it until it fits the frame.
- 0647a4c: - New: Portrait, a drawn person for people without a photo, and Portrait Editor, where people make their own.
  - Everywhere that Vera shows a person, `image` takes a Portrait as well as the address of a photo.
  - Photo Editor offers a portrait in place of a photo, with `onSavePortrait`.

### Patch Changes

- b53d696: - Checkbox, Radio Group, Switch and Choice Tiles line up with the middle of their label.
  - Times in the month of an Event Calendar stay on one line, so events are no longer cut in half.
  - The hull of a Vessel Profile goes around the last bay, not through it.
- Updated dependencies [a500256]
- Updated dependencies [d5f4dd2]
- Updated dependencies [0647a4c]
- Updated dependencies [0647a4c]
- Updated dependencies [e53dc36]
  - @vera-ui/tokens@0.2.0

## 0.1.2

### Patch Changes

- 91fa607: - `words` on `FormatProvider` now changes or translates every word in every part and add-on, also what only screen readers hear. Each package has its English words in one object to start from.
  - Pagination fits on the smallest phones, also with the page box and the buttons to both ends.
  - Counts of one are singular, such as "1 move". Cut-Off Times says "Planned tomorrow" and "Moved, was yesterday".
  - The table behind a Range Bar shows its mark again, and sentences over charts say "on December 5" and "in 2026".
- @vera-ui/tokens@0.1.2

## 0.1.1

### Patch Changes

- 1547df7: - `words` on `FormatProvider` changes or translates every word inside data tables, Pagination and the phone parts. `englishWords` from `@vera-ui/react/words` has all of them.
  - Pagination has buttons to the first and the last page and a box to type a page number in, once there are more than seven pages. Turn them off with `firstLast={false}` and `pageBox={false}`.
  - Country Picker, Phone Input and Phone Verification show flags with `mark="flag"` or `mark="both"`. The flags are downloaded only then.
  - The country button of Phone Input keeps to the round corners of its box, and Phone Verification puts the cursor back after a wrong code, also on a slow computer.
- @vera-ui/tokens@0.1.1

## 0.1.0

### Minor Changes

- 89d4b20: The first release. Names can still change until 1.0, and when one does, this file says what to replace.

### Patch Changes

- Updated dependencies [89d4b20]
  - @vera-ui/tokens@0.1.0
