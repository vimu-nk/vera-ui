# @vera-ui/shipping

## 1.0.1

### Patch Changes

- Updated dependencies [f084869]
  - @vera-ui/react@1.0.1
  - @vera-ui/maps@1.0.1

## 1.0.0

### Minor Changes

- 9f3639c: - New: `ContainerTracking` shows one container step by step, with what is planned, expected and really happened.
  - New: `SpaceBySailing` shows what is still free on the next sailings, for each share that is sold on its own.
  - `LegUtilization` has one bar for each leg, for what runs out first, with its name beside it and the others in words. It is always in rows, so `direction` is gone. The word `legUtilization.canRunOut` is gone too.
  - `ReeferMonitor`: the containers that need a look come first, with the reason and how long it has lasted. All others are small. New settings: `now`, and `since` for each container. A container that drifts or has no signal now counts as one that needs a look. The word `reeferMonitor.noAlarms` is gone.
  - `ScheduleRecovery` begins with what decides: back on time, cost, fuel and bookings, with the word Best. The chart shows the chosen way in color and the others in gray, and all dates open on demand.
  - `BayPlan` lists the stacks that are too heavy beside the plan. Pressing one shows it in the plan. Containers have no stripes anymore, and the utility `container-ribs` is gone.
  - Ports and kinds of containers are never yellow, because yellow only warns.
  - `VesselProfile`, `YardMap`, `YardBlock` and `ContainerJourney` have softer colors on large areas.
  - `PortRotation` on a clock says what its bars and dotted lines are. The words `planBar`, `realBar` and `wayLine` replace `portRotation.barsNote`.
  - Repair: the meters beside the quay in `BerthPlan` have all their digits, and a line without room in a vessel is left out instead of cut in the middle of a time.
  - Repair: the mark for dangerous goods in `BayPlan` by weight is red, as in the key.
  - Repair: times in the list of `CranePlan` and `ResourceSchedule` on a phone stay on one line.

### Patch Changes

- 44e4d2a: - `Kbd` draws soft keys without a border, with signs for Shift, Enter, Tab, Backspace and the arrows. Ctrl, Alt and Esc stay words. The color `kbd-border` is gone.
  - Repair: a Combobox with several choices no longer has an empty line below them.
  - Repair: long text in a Tag Input or a Combobox moves to a line of its own. Before, it went out of sight behind the last chip.
  - Chips in a field have the same space on all sides.
  - Repair: a Time Input is only as wide as its time.
  - Dark is calmer: dialogs, menus and everything that floats are as dark as a card (#0B0C0F), with one thin edge, and the page behind a dialog is dimmer. Selected rows are a quiet blue with white text. If you use `bg-layer-01-selected` or `bg-layer-overlay`, your own parts change too.
  - New colors: `text-selected` for the text of a chosen row, and `layer-current` for the step that waits.
  - The side bars have a slim scrollbar that takes no room and shows on hover and while scrolling. Side Panels, Split View and Notification Panel show theirs only then, too.
  - `ChangeList` lines up in columns, shows a long text once, and says "Not Set" and "Cleared" in words. New word: `changeList.notSet`.
  - `CommentThread` draws its line from person to person. `ApprovalTrail` has a gray box in dark. `WorkspaceSwitcher` has room for its second line.
  - `Tree`: the needle stands at the edge of the row, and with checkboxes the lines come down from the checkbox.
  - `AppShell` draws one frame: the header and the side navigation are one surface, and the page lies in it with one round corner. Without a `navigation` nothing changes.
  - `AppHeader`: the search is a filled box without an edge, and starts where the page starts. A `count` on `AppHeaderAction` is a red dot; screen readers still hear the number. The colors `app-header-field-border` and `app-header-field-border-hover` are gone, and `app-header-field-background-hover` is new.
  - Repair: the needle was 4 px too high in rows that had just opened.
  - Repair: icons stand in the middle of the first line of their text, in about 30 places.
  - Repair: `SecondaryNavigation` no longer grows out of a box that is smaller than the page.
  - Repair: `Prose` leaves the rows of lists in Vera's parts alone.
  - `ScrollArea` is in the Tab order only when nothing inside can be reached with the keyboard.
  - Repair: on a phone, the times in Working Hours and in the editor of a shift no longer run out at the side.
  - `DataTable`: group headings stand out in dark, with the new color `layer-group`.
  - `SearchHighlight` is teal in both themes, with the new color `search-match`. Yellow now always means a warning.
  - `Trend` is clearer in light. The new colors `support-success-trend-bg`, `-text` and the same for danger and neutral belong to it.
  - Charts: words have no outline anymore. `CombinedChart` draws soft bars with a strong edge at the end, and clear lines over them. New chart colors: `line-1` to `line-8`.
  - `EventCalendar` has a new month: strong dates, quiet days around the month, weeks as high as what is in them, and soft events without an edge. The line at the foot says how many events there are and in which time zone. `onCreate` draws the main button, at the end of the toolbar. New words: `eventCalendar.count` and `eventCalendar.timesIn`.
  - In every schedule, "Today" stands after the title and can always be pressed.
  - `WorkQueue`: the status stands beside the name for a moment, and the next item slides in. A second press in that time does nothing, so a double click never decides on two items.
  - `LayoutGrid`: from 42rem on, every part has its own share, so four quarters stand in one row and a row is never half empty.
  - `ItemList` in a `Container` without padding begins right under the title.
  - Repair: a currency value without a currency no longer breaks the page. It shows the plain number and says so in the console.
  - Repair: `FlowDiagram`, and the week of `EventCalendar`, show no scrollbar when everything fits.
  - New in `@vera-ui/maps`: `AreaEditor` draws an area, as a shape or a circle, with the mouse, a finger or the keyboard. New words: `areaEditor`.
  - `MapView`: routes and areas can be pressed, light up and open a card. `status` on a route puts "48 min Late" on its line, `trip` joins the parts of one trip, and `renderRouteDetails` and `renderAreaDetails` fill the card. If a press on them should do nothing, set `card={false}`.
  - `MapView`: `kinds` shows a key under the map that also hides and shows. A new button opens the map on the whole screen; `fullScreen={false}` takes it away.
  - `MapView`: moving places glide to their next position. A group says how many there are and how many need attention. Names stand on small plates, are not cut at the edge and don't lie under the buttons.
  - Street maps are gray and clearer, with road numbers, one-way streets, tunnels, stations, ferries, airports and useful places. Their names give way to markers, plates and buttons. `hide` also takes `"ferries"`, `"airports"` and `"places"`.
  - Repair: the times in `JourneyPlayback` stay on one line, and long times on the ruler of a schedule don't touch each other.
  - In dark, the buttons, plates and cards of a map, the bar of `DraftPlanBar` and the actions of `FloatingActionButton` are as dark as a card, with one thin edge.
  - In dark, meters, gauges, progress bars, sparklines, routes and the bars and lines of the shipping parts have the calmer blue of charts (`chart-categorical-01`). It is also easier to see on the empty part of a meter.
  - In dark, the current place in `OnThisPage` and `BottomNavigation` has white words, and the chosen answer in `EditConflict` is a quiet blue.
  - `CodeScanner` has no blur behind its buttons and words, but a darker plate.
  - Repair: the last time under `CraneProductivity` stays on one line.
  - Repair: checkboxes, circles and switches stay in the middle of the first line of their label when the text grows. Before, some stood too low.
  - `RichTextEditor` has a short bar: bold, italic and links stay in sight, and the rest is in three menus, Formatting, Lists and Insert. With little room, bold, italic and link join the first menu, and nothing hides behind dots.
  - `RichTextEditor`: `/` on an empty line opens the same list as Insert, and a new table gets the size that people point at. New words: `richTextEditor.insert`, `formatting`, `lists`, `divider`, `tableSize` and `helpInsert`.
  - Tables in a text have the gray head of `DataTable`, so it also shows in dark.
  - `Toolbar`: an action with `tone: "danger"` is red in the bar too, not only in the More menu.
  - `TemplateEditor`: blanks are teal, and Insert Field is a quiet button after the lists.
  - `MessageBox`: a `note` has a gray bar with a purple lock that says "Only your team sees this". The box no longer has a color of its own. The key for Send is drawn in Vera's own tooltip. New word: `messageBox.onlyYourTeam`.
  - `PhoneInput` is one box as wide as a number, with the country, the extension and a check mark inside. The line below shows only when the first digits are unusual. Screen readers still hear how the number was understood.
  - `CountryPicker`: the letters have no box, and the list is as wide as its field.
  - `PhoneNumber`: all rows are equally high, and Copy shows on hover, with Tab and always on touch screens.
  - `PhoneVerification`: Change stands right after the number.
  - `AnimatedScene` has six more scenes: `no-access`, `went-wrong`, `maintenance`, `first-one`, `sent` and `waiting`. In dark, the lines of all scenes are clearer.
  - `ErrorPage` takes an `illustration` in place of its icon.
  - The buttons to pause and play in `RivePlayer` have a thin edge.
  - Repair: after Change in `PhoneVerification`, the cursor is in the number again.
  - All colors are calmer: a fifth less color in dark and a tenth less in light. Red loses only half as much. Vera blue is now #2E52AE, before it was #294FB7. The lightness and with it the contrast stay the same. An app with its own brand color keeps that color in light, and gets a calmer one in dark.
  - The ring around the control that has focus is a soft blue. It is as wide as before and has about 5 to 1.
- Updated dependencies [44e4d2a]
- Updated dependencies [9f3639c]
- Updated dependencies
  - @vera-ui/react@1.0.0
  - @vera-ui/maps@1.0.0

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
