/**
 * Keeps a drag on this element, also when the pointer leaves it. False when the pointer is gone
 * already, for example a finger that was lifted at once, and there is nothing to drag any more.
 */
export function holdPointer(element: Element, pointerId: number): boolean {
  try {
    element.setPointerCapture(pointerId);
    return true;
  } catch {
    return false;
  }
}
