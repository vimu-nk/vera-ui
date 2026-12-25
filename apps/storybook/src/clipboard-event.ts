/** A copy or paste as a browser sends it. Firefox leaves the data out of an event made by hand. */
export function clipboardEvent(
  type: "copy" | "paste",
  clipboardData: DataTransfer,
): ClipboardEvent {
  const event = new ClipboardEvent(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: clipboardData });
  return event;
}
