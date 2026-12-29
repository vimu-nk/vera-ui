---
"@vera-ui/tokens": minor
"@vera-ui/react": minor
---

- Dark is darker. The page, cards, fields, menus and maps each moved one step down the gray scale, and lines between things are easier to see. `color.gray.1000` is new.
- The button that folds the Side Navigation is now at the top of the Side Navigation itself, so your logo stands alone in the App Header. With `collapse="hidden"` it stays in the App Header, because nothing else is left on the screen. An app that has `SideNavigationProvider` around a navigation of its own adds a button that calls `toggle` from `useSideNavigation`.
- Side Navigation has a `title` for the line beside that button.
- Repair: a Side Navigation with `collapse="hidden"` kept its full width and stopped answering clicks.
- Repair: your own `className` now wins over Vera's named sizes and spaces too, such as `h-8` over `h-control-md`.
