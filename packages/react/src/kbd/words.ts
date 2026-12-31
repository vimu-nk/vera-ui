export const kbdWords = {
  // What is printed on the keys. A German keyboard says "Strg" and "Umschalt". `Kbd` draws a sign
  // for Shift, Enter, Backspace and Tab, so their words show only where a shortcut is plain text.
  ctrlKey: "Ctrl",
  shiftKey: "Shift",
  altKey: "Alt",
  enterKey: "Enter",
  backspaceKey: "Backspace",
  deleteKey: "Del",
  escapeKey: "Esc",
  tabKey: "Tab",
  spaceKey: "Space",

  // What screen readers say.
  mod: "Command or Control",
  ctrl: "Control",
  shift: "Shift",
  alt: "Option or Alt",
  enter: "Enter",
  backspace: "Backspace",
  delete: "Delete",
  escape: "Escape",
  tab: "Tab",
  up: "Up arrow",
  down: "Down arrow",
  left: "Left arrow",
  right: "Right arrow",
  space: "Space",
  /** Keys that are pressed together: "Control plus K". */
  together: (keys: readonly string[]) => keys.join(" plus "),
};
