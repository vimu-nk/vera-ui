import { useSyncExternalStore } from "react";

/** A value that lives outside React, because the editor writes it and React only shows it. */
export class Store<T> {
  #value: T;
  #heard = new Set<() => void>();

  constructor(value: T) {
    this.#value = value;
  }
  get = (): T => this.#value;
  set = (value: T): void => {
    if (value === this.#value) return;
    this.#value = value;
    for (const tell of this.#heard) tell();
  };
  subscribe = (tell: () => void): (() => void) => {
    this.#heard.add(tell);
    return () => this.#heard.delete(tell);
  };
}

export const useStore = <T>(store: Store<T>): T =>
  useSyncExternalStore(store.subscribe, store.get, store.get);
