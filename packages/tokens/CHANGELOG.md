# @vera-ui/tokens

## 0.6.0

### Minor Changes

- e838592: - Dark is calm: the page is true black, text is a little softer, and edges are no brighter than they need to be. Fields keep 3 to 1. People who ask their device for more contrast (`prefers-contrast: more`) get 3 to 1 on every edge.
  - The larger the area, the softer the color, in both themes. Heatmaps, yards, bays and schedule blocks no longer end near white in dark or near black in light. Icons, links and the main button are richer in dark.
  - New colors: `accent-*-solid` for large blocks with white text, `layer-control` and `border-control` for secondary buttons, `border-field-hover`.
  - A new brand color now also reaches selected rows in dark.
  - Helper text in light is one step quieter than secondary text.
  - Containers in a Bay Plan have no outline anymore. `--vera-shipping-container` says how strong their color is.
  - The instructions and skills for AI tools explain how to choose a color by the size of its area.

## 0.5.0

### Minor Changes

- 5d7a558: - Dark is darker. The page, cards, fields, menus and maps each moved one step down the gray scale, and lines between things are easier to see. `color.gray.1000` is new.
  - The button that folds the Side Navigation is now at the top of the Side Navigation itself, so your logo stands alone in the App Header. With `collapse="hidden"` it stays in the App Header, because nothing else is left on the screen. An app that has `SideNavigationProvider` around a navigation of its own adds a button that calls `toggle` from `useSideNavigation`.
  - Side Navigation has a `title` for the line beside that button.
  - Repair: a Side Navigation with `collapse="hidden"` kept its full width and stopped answering clicks.
  - Repair: your own `className` now wins over Vera's named sizes and spaces too, such as `h-8` over `h-control-md`.

## 0.4.1

No changes in this release.

## 0.4.0

### Minor Changes

- 1e5bdd8: - Tinted backgrounds are one step stronger in light, so they can be seen on the page and not only on white: messages, trends, the subtle Button, the current page, and everything that is chosen.
  - The initials in an Avatar, an Account Menu and a Workspace Switcher stand on a stronger blue, and gray counts on a stronger gray, so they can be seen on something chosen too.

### Patch Changes

- 1a190ab: - Segmented Control has the same gap around the chosen option in light and in dark.

## 0.3.0

### Minor Changes

- a392800: - New: Error Page, for a wrong address, no access, a mistake on your side, and maintenance.
  - App Header follows the theme and looks like the Side Navigation. `theme="dark"` keeps it black in light too. Check that your logo can be seen on a light bar.
  - `AGENTS.md` in the package tells AI coding tools how to build with this version of Vera.
- 03acd57: - Card takes `imageRatio`, for pictures that are not 16 to 9.
  - Avatar has a size `3xl`, 96 pixels.
- 03acd57: - New: Reorder List. People put rows in order by dragging, with Alt and the arrow keys, or from a menu on the grip.

### Patch Changes

- 13c7779: - The focus outline shows again on every part. With Tailwind CSS 4, most parts gave it a width and a color but no style.
  - Quiet lines, `layer-02`, gray labels and skeletons show on dialogs, menus and everything else that floats in dark.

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

- e53dc36: - Street maps show motorways again. The map service calls them by another name than Vera asked for.
  - Roads, buildings, parks and water names are easier to see in light and dark, each with a token of its own.
  - Names on street maps are in the font of your app, IBM Plex by default, and no longer in bold Noto Sans from the map service. Only a service with its own `glyphs` keeps its letters.
  - `hide` leaves out roads, buildings, parks, railways or names, on `MapSettings` or one `MapView`.
  - `language` chooses the names on street maps. They come in Latin letters unless you ask for local ones.
  - `within` keeps people inside a country or a city.
  - Names of regions on the plain map are no longer in capital letters.

## 0.1.2

No changes in this release.

## 0.1.1

No changes in this release.

## 0.1.0

### Minor Changes

- 89d4b20: The first release. Names can still change until 1.0, and when one does, this file says what to replace.
