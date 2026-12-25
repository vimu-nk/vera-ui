import { type RefCallback, useCallback, useState } from "react";

/** The width of an element, kept up to date. Zero until it is on the page. */
export function useWidth<T extends HTMLElement>(): [RefCallback<T>, number, T | null] {
  const [width, setWidth] = useState(0);
  const [node, setNode] = useState<T | null>(null);
  const ref = useCallback((el: T | null) => {
    if (!el) return;
    setNode(el);
    const measure = () => setWidth(el.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width, node];
}
