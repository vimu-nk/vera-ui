---

## "@vera-ui/react": minor

- Dialog, Drawer, Bottom Sheet and Full Screen Task take `locked`, so nobody closes them while work is running.
- They start on their first field. `initialFocus` still wins.
- The lines above and below a long body show from the start, and follow content that changes.
- On phones, toasts move to the top while a dialog, drawer or sheet is open, so they don't cover its buttons.
- `MenuLinkItem` closes its menu when pressed.
