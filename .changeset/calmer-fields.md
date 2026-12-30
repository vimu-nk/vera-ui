---
"@vera-ui/tokens": minor
"@vera-ui/react": minor
---

- `Kbd` draws soft keys without a border, with signs for Shift, Enter, Tab, Backspace and the arrows. Ctrl, Alt and Esc stay words. The color `kbd-border` is gone.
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
