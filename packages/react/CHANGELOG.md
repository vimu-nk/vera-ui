# @vera-ui/react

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

- 8ab095f: - Repair: a chart with long or many names no longer makes a page scroll sideways on a phone. The hidden table for screen readers took up its full width.
- Updated dependencies [e838592]
  - @vera-ui/tokens@0.6.0

## 0.5.0

### Minor Changes

- 5d7a558: - Dark is darker. The page, cards, fields, menus and maps each moved one step down the gray scale, and lines between things are easier to see. `color.gray.1000` is new.
  - The button that folds the Side Navigation is now at the top of the Side Navigation itself, so your logo stands alone in the App Header. With `collapse="hidden"` it stays in the App Header, because nothing else is left on the screen. An app that has `SideNavigationProvider` around a navigation of its own adds a button that calls `toggle` from `useSideNavigation`.
  - Side Navigation has a `title` for the line beside that button.
  - Repair: a Side Navigation with `collapse="hidden"` kept its full width and stopped answering clicks.
  - Repair: your own `className` now wins over Vera's named sizes and spaces too, such as `h-8` over `h-control-md`.
- 30d9d53: - New: two skills for AI coding tools come with the package. `vera-ui` builds and changes screens, and `vera-review` lists what to repair in a finished one. `npx skills sync` adds them to an app.

### Patch Changes

- Updated dependencies [5d7a558]
  - @vera-ui/tokens@0.5.0

## 0.4.1

### Patch Changes

- d0dd500: - Segmented Control, Lozenge, Tag and Badge stay as wide as their content in a column. Before, a column stretched them and left blank space.
- @vera-ui/tokens@0.4.1

## 0.4.0

### Minor Changes

- 1e5bdd8: - Tinted backgrounds are one step stronger in light, so they can be seen on the page and not only on white: messages, trends, the subtle Button, the current page, and everything that is chosen.
  - The initials in an Avatar, an Account Menu and a Workspace Switcher stand on a stronger blue, and gray counts on a stronger gray, so they can be seen on something chosen too.

### Patch Changes

- 1a190ab: - Segmented Control has the same gap around the chosen option in light and in dark.
- Updated dependencies [1e5bdd8]
- Updated dependencies [1a190ab]
  - @vera-ui/tokens@0.4.0

## 0.3.0

### Minor Changes

- 03acd57: - Line Chart, Bar Chart, Combined Chart, Histogram and the measures of Scatter Chart take `max`, the end of the scale.
  - Heatmap rows take an `id`, a `description` and `texts`, and can be picked with `selectedRow` and `onRowSelect`.
  - Line, Area and Bar Charts keep names in the order of the data, also when some have no value.
- 03acd57: - Select knows the type of its values, and `value` is a list only with `multiple`. TypeScript now refuses a state that can hold both one value and a list.
  - One-Time Code shows whether the code is being checked, accepted or wrong with `status`, takes `autoFocus`, and fits narrow phones.
  - Fieldset takes `size="field"`, `optional` and `optionalText`.
  - Date Picker and Time Input give `null` while the typed text can't be used, instead of the last good value.
  - Date Picker and Time Input fill the width they are given. The two boxes of Date Time Picker have names of their own for screen readers.
  - File Upload draws rows of your own with `renderFile`.
  - A file limit set in steps of 1024 reads the same as in your hint: `25 * 1024 * 1024` is "25 MB". `formatBytes` takes the limit as its second value.
- 03acd57: - Breadcrumbs levels take `onClick` in place of `href`, for folders without an address.
  - Secondary Navigation holds other content than pages, folds to a rail with `collapsible`, and stays in view inside App Shell.
  - `Page` takes `width="edge"` for a map or a video that touches every edge.
  - App Shell opens a page at the section named in its address.
  - Saved navigation, tables and lists no longer cause a hydration error on pages made on a server.
  - Pagination takes `rowsOnPage`, for a short last page when nobody knows the total.
- a392800: - New: Error Page, for a wrong address, no access, a mistake on your side, and maintenance.
  - App Header follows the theme and looks like the Side Navigation. `theme="dark"` keeps it black in light too. Check that your logo can be seen on a light bar.
  - `AGENTS.md` in the package tells AI coding tools how to build with this version of Vera.
- 03acd57: - Card takes `imageRatio`, for pictures that are not 16 to 9.
  - Avatar has a size `3xl`, 96 pixels.
- 03acd57: - New: Reorder List. People put rows in order by dragging, with Alt and the arrow keys, or from a menu on the grip.
- dac7087: - New: the command `vera-check` finds colors, text sizes, corners and shadows that an app made up, and says which of Vera's to use. Your own parts are welcome, and `vera-ok: the reason` allows a value.
  - `AGENTS.md` explains how to build and change parts of your own, and which of Tailwind's classes do nothing.
- 03acd57: - Dialog, Drawer, Bottom Sheet and Full Screen Task take `locked`, so nobody closes them while work is running.
  - They start on their first field. `initialFocus` still wins.
  - The lines above and below a long body show from the start, and follow content that changes.
  - On phones, toasts move to the top while a dialog, drawer or sheet is open, so they don't cover its buttons.
  - `MenuLinkItem` closes its menu when pressed.

### Patch Changes

- 13c7779: - The focus outline shows again on every part. With Tailwind CSS 4, most parts gave it a width and a color but no style.
  - Quiet lines, `layer-02`, gray labels and skeletons show on dialogs, menus and everything else that floats in dark.
- Updated dependencies [13c7779]
- Updated dependencies [a392800]
- Updated dependencies [03acd57]
- Updated dependencies [03acd57]
  - @vera-ui/tokens@0.3.0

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
